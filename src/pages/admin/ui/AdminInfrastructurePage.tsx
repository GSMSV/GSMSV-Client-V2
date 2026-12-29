import { useCallback, useEffect, useState } from 'react';
import { DemoPagePlaceholder } from '../../../widgets/student-shell';
import { matchPath, Navigate, useLocation, useNavigate } from 'react-router';
import { listAdminResources, listInfraNodes, listNodeVms } from '../../../entities/infra-node';
import type { DemoInfraSnapshot } from '../../../entities/infra-node';
import { listNotifications } from '../../../entities/notification';
import { getSessionUser } from '../../../entities/session';
import { AdminAllVmsContent } from './AdminAllVmsContent';
import { ApiRequestError } from '../../../shared/api';
import { isDemoMode, simulateDemoRequest } from '../../../shared/demo';
import { Button } from '../../../shared/ui/controls';
import { useResponsiveNavigation } from '../../../shared/ui/controls';
import { Banner, ErrorCard, LoadingCard } from '../../../shared/ui/feedback';
import { NotificationPanel } from '../../../features/notification-panel';
import { Breadcrumb, Lead, PageTitle, TitleGroup } from '../../../shared/ui/typography';
import { icon, initialState, type LoadState, type NodeVmState } from '../model/infrastructureModel';
// 스타일 모듈은 위 import들 뒤에 평가되어야 기존과 같은 CSS 주입 순서를 유지한다.
import { Heading, Layout, Main, MainColumn, NavigationOverlay, Page, StateArea } from './infrastructureStyles';
import { AdminHeader } from './AdminHeader';
import { AdminSidebar } from './AdminSidebar';
import { InfrastructureNodeSection } from './InfrastructureNodeSection';
import { InfrastructurePanels } from './InfrastructurePanels';
import { InfrastructureSummary } from './InfrastructureSummary';

export default function AdminInfrastructurePage() {
  const demoMode = isDemoMode();
  if (demoMode && getSessionUser()?.role !== 'admin') return <Navigate to="/" replace />;
  return <AdminInfrastructure demoMode={demoMode} />;
}

function AdminInfrastructure({ demoMode }: { demoMode: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigation = useResponsiveNavigation();
  const isAllVmsView = Boolean(matchPath('/admin/vms', location.pathname));
  const [state, setState] = useState<LoadState>(initialState);
  const [demoSnapshot, setDemoSnapshot] = useState<DemoInfraSnapshot | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [nodeVmStates, setNodeVmStates] = useState<Record<string, NodeVmState>>({});
  const [expandedNode, setExpandedNode] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [demoPowerError, setDemoPowerError] = useState(false);
  const closeNotifications = useCallback(() => {
    setNotificationsOpen(false);
    window.requestAnimationFrame(() => document.getElementById('admin-notifications-trigger')?.focus());
  }, []);

  const load = useCallback(async (signal: AbortSignal) => {
    setState(current => ({ kind: 'loading', nodes: current.nodes, resources: current.resources, checkedAt: current.checkedAt }));
    try {
      if (demoMode) {
        const { getDemoInfraSnapshot } = await import('../../../entities/infra-node');
        await simulateDemoRequest('admin-infra', signal);
        if (signal.aborted) return;
        const snapshot = getDemoInfraSnapshot();
        const checkedAt = new Date();
        setDemoSnapshot(snapshot);
        setNodeVmStates(Object.fromEntries(snapshot.nodes.map(node => [node.node, {
          loading: false,
          error: false,
          unavailable: !node.online,
          items: snapshot.nodeVms[node.node] ?? [],
        }])));
        setExpandedNode(null);
        setState({ kind: 'ready', nodes: snapshot.nodes, resources: snapshot.resources, checkedAt });
        return;
      }
      setDemoSnapshot(null);
      const [nodes, resources] = await Promise.all([listInfraNodes(signal), listAdminResources(signal)]);
      if (!signal.aborted) {
        const initialVmStates = Object.fromEntries(nodes.map(node => [node.node, node.online
          ? { loading: true, error: false, unavailable: false, items: [] }
          : { loading: false, error: false, unavailable: true, items: [] }])) as Record<string, NodeVmState>;
        setNodeVmStates(initialVmStates);
        setExpandedNode(null);
        setState({ kind: 'ready', nodes, resources, checkedAt: new Date() });
        void Promise.all(nodes.map(async node => {
          if (!node.online) {
            return { node: node.node, state: { loading: false, error: false, unavailable: true, items: [] } as NodeVmState };
          }
          try {
            return { node: node.node, state: { loading: false, error: false, unavailable: false, items: await listNodeVms(node.node, signal) } as NodeVmState };
          } catch {
            return { node: node.node, state: { loading: false, error: true, unavailable: false, items: [] } as NodeVmState };
          }
        })).then(results => {
          if (!signal.aborted) setNodeVmStates(Object.fromEntries(results.map(result => [result.node, result.state])));
        });
      }
    } catch (error) {
      if (signal.aborted) return;
      const status = error instanceof ApiRequestError ? error.status : null;
      setState(current => status === 401 || status === 403
        ? { kind: 'error', nodes: [], resources: [], checkedAt: null, status }
        : { kind: 'error', nodes: current.nodes, resources: current.resources, checkedAt: current.checkedAt, status });
    }
  }, [demoMode]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, refreshKey]);

  useEffect(() => {
    const controller = new AbortController();
    void listNotifications(controller.signal)
      .then(result => { if (!controller.signal.aborted) setUnreadCount(result.unread_count); })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const nodes = state.nodes;
  const onlineCount = nodes.filter(node => node.online).length;
  const offlineNodes = nodes.filter(node => !node.online);
  const cloneQueue = nodes.reduce((total, node) => total + Math.max(0, node.clone_queue_length), 0);
  const vmResources = state.resources.filter(resource => resource.type === 'vm');
  const runningVmCount = vmResources.filter(resource => resource.power_state === 'running').length;
  const stoppedVmCount = vmResources.filter(resource => resource.power_state === 'stopped').length;
  const unknownPowerStateCount = vmResources.length - runningVmCount - stoppedVmCount;
  const refresh = () => setRefreshKey(value => value + 1);

  const loadNodeVms = async (node: string) => {
    if (demoMode) return;
    if (nodeVmStates[node]?.loading) return;
    if (nodeVmStates[node] && !nodeVmStates[node].error) return;
    setNodeVmStates(current => ({ ...current, [node]: { loading: true, error: false, unavailable: false, items: current[node]?.items ?? [] } }));
    try {
      const items = await listNodeVms(node);
      setNodeVmStates(current => ({ ...current, [node]: { loading: false, error: false, unavailable: false, items } }));
    } catch {
      setNodeVmStates(current => ({ ...current, [node]: { loading: false, error: true, unavailable: false, items: [] } }));
    }
  };

  const toggleNodeVms = (node: string) => {
    if (expandedNode === node) {
      setExpandedNode(null);
      return;
    }
    setExpandedNode(node);
    void loadNodeVms(node);
  };

  // Figma 26-01/02, 28-03/04: 본문 카드 자리마다 로딩 막대나 오류 카드를 채운다.
  const demoPlaceholderRows = isAllVmsView ? [236, 232, [192, 166]] : [[92, 92, 92, 92], { title: 'Node' }, [216, 216, 216], [224, 205]];
  const stateContent = () => {
    if (demoMode && state.nodes.length === 0 && (state.kind === 'loading' || (state.kind === 'error' && state.status !== 401 && state.status !== 403))) {
      return <DemoPagePlaceholder status={state.kind === 'loading' ? 'loading' : 'error'} onRetry={refresh} rows={demoPlaceholderRows} label={isAllVmsView ? 'VM 정보를 불러오는 중' : '노드 정보를 불러오는 중'} />;
    }
    if (state.kind === 'loading' && state.nodes.length === 0) {
      return <StateArea aria-label="노드 정보를 불러오는 중"><LoadingCard height={360} /></StateArea>;
    }
    if (state.kind === 'error' && state.nodes.length === 0) {
      if (state.status === 401) {
        return <Banner tone="warning" icon={icon('lock')} title="로그인이 필요합니다" description="관리자 계정으로 로그인한 뒤 다시 시도해 주세요." action={<Button variant="secondary" onClick={() => navigate('/login')}>로그인</Button>} />;
      }
      if (state.status === 403) {
        return <Banner tone="danger" icon={icon('shield')} title="관리자 권한이 필요합니다" description="이 화면은 관리자만 볼 수 있습니다. 계정 권한은 서버에서 확인합니다." />;
      }
      return <ErrorCard onRetry={refresh} />;
    }
    if (state.kind === 'loading') return <StateArea aria-label="노드 정보를 새로고침하는 중"><LoadingCard height={360} /></StateArea>;
    return null;
  };

  const hasVisibleData = state.kind === 'ready' || state.nodes.length > 0;
  const hasVmSnapshot = state.kind === 'ready' || state.checkedAt !== null;

  return (
    <Layout>
      <AdminSidebar demoMode={demoMode} location={location} navigate={navigate} navigation={navigation} />
      {navigation.open && <NavigationOverlay type="button" tabIndex={-1} aria-label="메뉴 닫기" onClick={navigation.close} />}

      <MainColumn inert={navigation.open}>
        <AdminHeader navigation={navigation} notificationsOpen={notificationsOpen} setNotificationsOpen={setNotificationsOpen} unreadCount={unreadCount} />

        <Main>
          <Page>
            {isAllVmsView ? (
              <>
                <Breadcrumb>관리자 / 전체 VM</Breadcrumb>
                <Heading>
                  <TitleGroup>
                    <PageTitle>전체 VM</PageTitle>
                    <Lead>소유자, Node, 상태와 사용 목적을 확인하고 필요한 조치를 진행하세요.</Lead>
                  </TitleGroup>
                </Heading>
                {hasVmSnapshot ? (
                  <>
                    {state.kind === 'loading' && hasVmSnapshot && (
                      <Banner tone="neutral" icon={icon('sync')} title="VM 정보를 새로고침하는 중입니다" description="이전 조회 결과를 계속 표시합니다." />
                    )}
                    {state.kind === 'error' && hasVmSnapshot && (
                      <Banner tone="warning" icon={icon('alert')} title="최신 VM 정보를 불러오지 못했습니다" description="이전 조회 결과를 표시하고 있습니다." action={<Button variant="secondary" onClick={refresh}>다시 시도</Button>} />
                    )}
                    {demoPowerError && <Banner tone="danger" title="VM 상태를 저장하지 못했습니다" description="잠시 뒤 다시 시도해 주세요." />}
                    <AdminAllVmsContent
                      resources={vmResources}
                      nodes={nodes}
                      nodeVmStates={nodeVmStates}
                      expiringGrns={demoSnapshot?.expiringGrns}
                      demoVmDetails={demoSnapshot?.vmDetails}
                      onDemoPowerAction={demoSnapshot ? async (grn, powerState) => {
                        const { getDemoInfraSnapshot, setDemoAdminVmPower } = await import('../../../entities/infra-node');
                        const snapshot = getDemoInfraSnapshot();
                        if (!snapshot.resources.some(resource => resource.grn === grn)) {
                          setDemoPowerError(true);
                          return;
                        }
                        if (!setDemoAdminVmPower(grn, powerState)) {
                          setDemoPowerError(true);
                          return;
                        }
                        const nextSnapshot = getDemoInfraSnapshot();
                        setDemoPowerError(false);
                        setDemoSnapshot(nextSnapshot);
                        setState(current => current.kind === 'ready' ? { ...current, resources: nextSnapshot.resources } : current);
                      } : undefined}
                      onOpenDetails={demoSnapshot ? grn => navigate(`/admin/vms/${encodeURIComponent(grn)}`) : undefined}
                      onRefresh={refresh}
                      refreshDisabled={state.kind === 'loading'}
                    />
                  </>
                ) : stateContent()}
                {/* Figma 26·28에는 조회 시각 문구가 없다. 실제 API 모드에서만 남긴다. */}{!demoSnapshot && <Breadcrumb aria-live="polite">최근 조회 {state.checkedAt ? new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' }).format(state.checkedAt) : '—'}</Breadcrumb>}
              </>
            ) : (
              <>
            <Breadcrumb>관리자 / 인프라 현황</Breadcrumb>
            <Heading>
              <TitleGroup>
                <PageTitle>인프라 현황</PageTitle>
                <Lead>Node 상태와 생성 대기열을 한곳에서 확인하세요.</Lead>
              </TitleGroup>
              <Button variant="secondary" icon={icon('sync')} onClick={refresh} disabled={state.kind === 'loading'}>새로고침</Button>
            </Heading>

            {hasVisibleData ? (
              <>
                {state.kind === 'loading' && state.nodes.length > 0 && (
                  <Banner tone="neutral" icon={icon('sync')} title="Node 정보를 새로고침하는 중입니다" description="이전 조회 결과를 계속 표시합니다." />
                )}
                {state.kind === 'error' && state.nodes.length > 0 && (
                  <Banner tone="warning" icon={icon('alert')} title="최신 Node 정보를 불러오지 못했습니다" description="이전 조회 결과를 표시하고 있습니다." action={<Button variant="secondary" onClick={refresh}>다시 시도</Button>} />
                )}
                <InfrastructureSummary
                  nodes={nodes}
                  onlineCount={onlineCount}
                  offlineNodes={offlineNodes}
                  vmResources={vmResources}
                  runningVmCount={runningVmCount}
                  stoppedVmCount={stoppedVmCount}
                  unknownPowerStateCount={unknownPowerStateCount}
                  cloneQueue={cloneQueue}
                  demoSnapshot={demoSnapshot}
                />

                {offlineNodes.length > 0 && (
                  <Banner
                    tone="warning"
                    icon={icon('alert')}
                    title={demoSnapshot ? `${offlineNodes[0]?.node ?? '오프라인 Node'}의 상태를 확인할 수 없습니다` : `${offlineNodes.length}개 Node의 상태를 확인할 수 없습니다`}
                    description={demoSnapshot ? '이 Node의 지표만 표시되지 않습니다. 다른 Node의 조회와 관리는 계속할 수 있습니다.' : '오프라인 Node의 CPU·메모리·가동 시간은 API 값 그대로 비워 두었습니다. 온라인 Node 조회와 관리는 계속할 수 있습니다.'}
                    action={<Button variant="secondary" icon={icon('sync')} onClick={refresh} disabled={state.kind === 'loading'}>다시 확인</Button>}
                  />
                )}

                <InfrastructureNodeSection
                  state={state}
                  nodes={nodes}
                  demoSnapshot={demoSnapshot}
                  nodeVmStates={nodeVmStates}
                  expandedNode={expandedNode}
                  toggleNodeVms={toggleNodeVms}
                  loadNodeVms={loadNodeVms}
                  refresh={refresh}
                />

                <InfrastructurePanels demoSnapshot={demoSnapshot} navigate={navigate} />
                {/* Figma 26·28에는 조회 시각 문구가 없다. 실제 API 모드에서만 남긴다. */}{!demoSnapshot && <Breadcrumb aria-live="polite">최근 조회 {state.checkedAt ? new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Seoul' }).format(state.checkedAt) : '—'}</Breadcrumb>}
              </>
            ) : stateContent()}
              </>
            )}
          </Page>
        </Main>
      </MainColumn>
      <NotificationPanel
        open={notificationsOpen}
        onClose={closeNotifications}
        onUnreadCountChange={setUnreadCount}
        onOpenResource={path => navigate(path)}
      />
    </Layout>
  );
}
