import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  createDomain,
  createFirewallRule,
  createPortForward,
  deleteDomain,
  deleteFirewallRule,
  deletePortForward,
  listDomains,
  listFirewallRules,
  listPortForwards,
  restoreDefaultPortForwards,
  setFirewallEnabled,
  type Domain,
  type FirewallAction,
  type FirewallDirection,
  type FirewallProtocol,
  type NetworkProtocol,
} from '../../entities/network';
import { getDemoTeam } from '../../entities/team/demo';
import { canManageDemoVm, useDemoVmResourceState } from '../../entities/vm';
import { getSessionUser } from '../../entities/session';
import { consumeDemoFailure, DemoSimulatedError, isDemoMode, simulateDemoRequest } from '../../shared/demo';
import { Octicon } from '../../shared/ui/icons';
import { VmUnavailablePage } from '../vm/VmUnavailablePage';
import { findDeletedDemoVm } from '../vm/vmDemoHelpers';
import { useOverlayDismiss } from '../vm/useOverlayDismiss';
import { StudentShell, type StudentNavigationKey } from '../../widgets/student-shell';
import { DialogTitle, Lead, PageTitle } from '../../shared/ui/typography';
import { DeleteConfirmDialogBody } from './DeleteConfirmDialog';
import { DomainAddDialogBody, DomainDetailsDialogBody } from './DomainDialogs';
import {
  FirewallConfirmDialogBody,
  FirewallDisableConfirmDialogBody,
  FirewallDisableErrorDialogBody,
  FirewallDisableLoadingDialogBody,
  FirewallEnableErrorDialogBody,
  FirewallErrorDialogBody,
  RuleAddDialogBody,
} from './FirewallDialogs';
import { DomainSection } from './DomainSection';
import { FirewallSection } from './FirewallSection';
import { FirewallStatusPanel } from './FirewallStatusPanel';
import { apiMessage, initial, type ActionKind, type ConfirmTarget, type Loadable } from './networkModel';
import { PortAddDialogBody, RestoreDefaultsDialogBody } from './PortForwardDialogs';
import { PortForwardSection } from './PortForwardSection';
import {
  Banner,
  BannerCaption,
  BannerText,
  Breadcrumb,
  Dialog,
  Heading,
  Overlay,
  Page,
  Tab,
  Tabs,
} from './styles';

function DialogFrame({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useOverlayDismiss(true, onClose, dialogRef);
  return (
    <Overlay onMouseDown={event => { if (event.currentTarget === event.target) onClose(); }}>
      <Dialog ref={dialogRef} role="dialog" aria-modal="true" aria-label={title}>
        <DialogTitle>{title}</DialogTitle>
        {children}
      </Dialog>
    </Overlay>
  );
}

export default function VMNetworkPage() {
  const { vmGrn, teamId: routeTeamId } = useParams<{ vmGrn: string; teamId?: string }>();
  const navigate = useNavigate();
  const user = getSessionUser();
  const demoMode = isDemoMode();
  const [vmState] = useDemoVmResourceState(vmGrn);
  const demoVm = demoMode ? vmState.vms.find(vm => (
    (vm.grn === vmGrn || vm.id === vmGrn) && (!routeTeamId || vm.teamId === routeTeamId)
  )) : undefined;
  const networkGrn = demoMode ? demoVm?.grn : vmGrn;
  const readOnly = demoMode && (!demoVm || demoVm.status === 'queued' || !canManageDemoVm(demoVm));
  const teamId = routeTeamId ?? (demoVm?.owner === 'team' ? demoVm.teamId : undefined);
  const resourceVmId = encodeURIComponent(demoVm?.id ?? vmGrn ?? '');
  const resourceBase = teamId
    ? `/teams/${encodeURIComponent(teamId)}/vms/${resourceVmId}`
    : `/vms/${resourceVmId}`;
  const fallbackNetworkPath = teamId
    ? `/teams/${encodeURIComponent(teamId)}/vms/${encodeURIComponent(networkGrn ?? vmGrn ?? '')}/network`
    : `/vms/${encodeURIComponent(networkGrn ?? vmGrn ?? '')}/network`;
  const demoNavigationAvailable = Boolean(demoMode && demoVm && (demoVm.owner !== 'team' || demoVm.teamId === teamId));
  const [ports, setPorts] = useState<Loadable<Awaited<ReturnType<typeof listPortForwards>>>>(initial);
  const [rules, setRules] = useState<Loadable<Awaited<ReturnType<typeof listFirewallRules>>>>(initial);
  const [domains, setDomains] = useState<Loadable<Awaited<ReturnType<typeof listDomains>>>>(initial);
  const [reloadKey, setReloadKey] = useState(0);
  const [action, setAction] = useState<ActionKind>(null);
  const [domainDetailsId, setDomainDetailsId] = useState<string>();
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [portForm, setPortForm] = useState({ internalPort: '', protocol: 'tcp' as NetworkProtocol, allowedSource: '', description: '' });
  const [ruleForm, setRuleForm] = useState({ action: 'accept' as FirewallAction, direction: 'in' as FirewallDirection, protocol: 'tcp' as FirewallProtocol, dport: '', source: '' });
  const [domainForm, setDomainForm] = useState({ subdomain: '', internalPort: '' });
  const [autoAllowOpenPorts, setAutoAllowOpenPorts] = useState(true);

  const load = useCallback(async (signal: AbortSignal) => {
    if (!networkGrn) {
      if (demoMode) return;
      setPorts({ value: null, loading: false, error: true });
      setRules({ value: null, loading: false, error: true });
      setDomains({ value: null, loading: false, error: true });
      return;
    }
    setPorts(current => ({ ...current, loading: true, error: false }));
    setRules(current => ({ ...current, loading: true, error: false }));
    setDomains(current => ({ ...current, loading: true, error: false }));
    if (demoMode) {
      try {
        await simulateDemoRequest('vm-network', signal);
      } catch {
        if (signal.aborted) return;
        setPorts({ value: null, loading: false, error: true });
        setRules({ value: null, loading: false, error: true });
        setDomains({ value: null, loading: false, error: true });
        return;
      }
      if (signal.aborted) return;
    }
    const [portResult, ruleResult, domainResult] = await Promise.allSettled([
      listPortForwards(networkGrn, signal), listFirewallRules(networkGrn, signal), listDomains(networkGrn, signal),
    ]);
    if (signal.aborted) return;
    setPorts(portResult.status === 'fulfilled' ? { value: portResult.value, loading: false, error: false } : { value: null, loading: false, error: true });
    setRules(ruleResult.status === 'fulfilled' ? { value: ruleResult.value, loading: false, error: false } : { value: null, loading: false, error: true });
    setDomains(domainResult.status === 'fulfilled' ? { value: domainResult.value, loading: false, error: false } : { value: null, loading: false, error: true });
  }, [demoMode, networkGrn]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, reloadKey]);

  const reload = () => setReloadKey(value => value + 1);
  const hasPendingDomain = domains.value?.items.some(domain => domain.sync_status === 'pending');
  useEffect(() => {
    if (!demoMode || !networkGrn || !hasPendingDomain) return;
    const timer = window.setInterval(() => {
      void listDomains(networkGrn)
        .then(value => setDomains({ value, loading: false, error: false }))
        .catch(() => setDomains({ value: null, loading: false, error: true }));
    }, 650);
    return () => window.clearInterval(timer);
  }, [demoMode, hasPendingDomain, networkGrn]);

  const domainDetails = domains.value?.items.find(domain => domain.id === domainDetailsId && domain.sync_status !== 'synced');
  const firewallEnabled = rules.value?.enabled ?? false;
  const firewallAllowRuleCount = rules.value?.items.filter(rule => rule.action === 'accept' && rule.direction === 'in').length ?? 0;
  const customPortCount = ports.value?.items.filter(port => port.kind === 'custom').length ?? 0;
  const portsRemaining = Math.max(0, (ports.value?.limits.custom ?? 0) - customPortCount);
  const domainRemaining = Math.max(0, (domains.value?.limits.per_vm ?? 0) - (domains.value?.items.length ?? 0));
  const ruleRemaining = Math.max(0, (rules.value?.limits.per_vm ?? 0) - (rules.value?.items.length ?? 0));
  // 처음 불러올 때만 표를 로딩 카드로 바꾼다. 작업 뒤 다시 불러올 때는 기존 표를 유지해 화면 높이가 출렁이지 않게 한다.
  const busy = (ports.loading && !ports.value) || (rules.loading && !rules.value) || (domains.loading && !domains.value);
  const refreshing = ports.loading || rules.loading || domains.loading;
  const firewallApplying = action === 'firewall-loading' || action === 'firewall-enable-loading';
  const pendingRuleAllows = action === 'firewall-loading' && ruleForm.action === 'accept' && ruleForm.direction === 'in' ? 1 : 0;
  const applyingRuleCount = firewallAllowRuleCount + pendingRuleAllows;
  const hasUnsavedInput = Boolean(
    (action === 'port' && (portForm.internalPort || portForm.allowedSource || portForm.description || portForm.protocol !== 'tcp'))
    || ((action === 'rule' || action?.startsWith('firewall-')) && (
      ruleForm.dport || ruleForm.source || ruleForm.action !== 'accept'
      || ruleForm.direction !== 'in' || ruleForm.protocol !== 'tcp'
    ))
    || (action === 'domain' && (domainForm.subdomain || domainForm.internalPort)),
  );
  const expectedInternalPort = useMemo(() => Number.parseInt(domainForm.internalPort, 10), [domainForm.internalPort]);

  const navigateFromShell = (item: Exclude<StudentNavigationKey, 'none'>) => {
    if (item === 'home') navigate(teamId ? `/teams/${encodeURIComponent(teamId)}` : '/');
    if (item === 'team') navigate(teamId ? `/teams/${encodeURIComponent(teamId)}` : '/teams');

    return ['home', 'team'].includes(item);
  };

  const finishAction = () => {
    setAction(null);
    setConfirmTarget(null);
    setError('');
    setSubmitting(false);
    setPortForm({ internalPort: '', protocol: 'tcp', allowedSource: '', description: '' });
    setRuleForm({ action: 'accept', direction: 'in', protocol: 'tcp', dport: '', source: '' });
    setDomainForm({ subdomain: '', internalPort: '' });
  };

  const handleActionError = (cause: unknown, label: string) => {
    // 시뮬레이션 실패는 대화상자 본문이 상황을 설명하므로 별도 오류 문구를 붙이지 않는다.
    if (cause instanceof DemoSimulatedError) { setError(''); return; }
    setError(demoMode && cause instanceof Error ? cause.message : apiMessage(cause, label));
  };

  async function submitPort(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly || !networkGrn) return;
    const internalPort = Number.parseInt(portForm.internalPort, 10);
    if (!Number.isInteger(internalPort) || internalPort < 1 || internalPort > 65535) {
      setError('내부 포트는 1부터 65535 사이의 숫자여야 합니다.'); return;
    }
    setSubmitting(true); setError('');
    try {
      await createPortForward(networkGrn, {
        internal_port: internalPort,
        protocol: portForm.protocol,
        ...(portForm.allowedSource.trim() ? { allowed_source: portForm.allowedSource.trim() } : {}),
        ...(portForm.description.trim() ? { description: portForm.description.trim() } : {}),
      });
      setNotice('외부 접속 포트를 추가했습니다.'); finishAction(); reload();
    } catch (cause) { handleActionError(cause, '포트 추가'); setSubmitting(false); }
  }

  async function submitRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly || !networkGrn) return;
    if (ruleForm.protocol !== 'icmp' && !ruleForm.dport.trim()) { setError('포트 또는 포트 범위를 입력해 주세요.'); return; }
    if (ruleForm.protocol !== 'icmp' && !/^(?:[1-9]\d{0,4})(?::(?:[1-9]\d{0,4}))?$/.test(ruleForm.dport.trim())) {
      setError('포트는 1~65535 숫자 하나 또는 시작:끝 범위로 입력해 주세요.'); return;
    }
    if (ruleForm.protocol !== 'icmp') {
      const [startPort, endPort = startPort] = ruleForm.dport.split(':').map(Number);
      if (startPort > 65535 || endPort > 65535 || endPort < startPort) { setError('포트 범위는 1~65535이고 끝 포트가 시작 포트보다 커야 합니다.'); return; }
    }
    setError('');
    if (demoMode && firewallEnabled) await confirmFirewallRule();
    else setAction('firewall-confirm');
  }

  async function confirmFirewallRule() {
    if (readOnly || !networkGrn) return;
    const enabling = !firewallEnabled;
    // 이미 켜진 방화벽에 규칙만 더할 때는 "방화벽을 켜는 중" 상태를 띄우지 않고 규칙 대화상자에서 진행한다.
    const applying = enabling || !demoMode;
    setSubmitting(true); setError(''); if (applying) setAction('firewall-loading');
    try {
      if (demoMode && enabling) {
        await new Promise(resolve => window.setTimeout(resolve, 300));
        if (consumeDemoFailure('vm-firewall')) throw new DemoSimulatedError('vm-firewall');
      }
      if (demoMode && enabling && autoAllowOpenPorts && ports.value) {
        const existing = rules.value?.items ?? [];
        const openPorts = ports.value.items.filter((port, index, all) => all.findIndex(other => other.internal_port === port.internal_port && other.protocol === port.protocol) === index);
        for (const port of openPorts) {
          const covered = existing.some(rule => rule.action === 'accept' && rule.direction === 'in' && rule.protocol === port.protocol && rule.dport === String(port.internal_port));
          if (!covered) await createFirewallRule(networkGrn, { action: 'accept', direction: 'in', protocol: port.protocol, dport: String(port.internal_port) });
        }
      }
      await createFirewallRule(networkGrn, {
        action: ruleForm.action,
        direction: ruleForm.direction,
        protocol: ruleForm.protocol,
        ...(ruleForm.dport.trim() && ruleForm.protocol !== 'icmp' ? { dport: ruleForm.dport.trim() } : {}),
        ...(ruleForm.source.trim() ? { source: ruleForm.source.trim() } : {}),
      });
      setNotice(!demoMode || enabling ? '방화벽 규칙을 추가했습니다. 방화벽이 켜졌습니다.' : '방화벽 규칙을 추가했습니다.'); finishAction(); reload();
    } catch (cause) {
      if (!applying) { handleActionError(cause, '규칙 추가'); setSubmitting(false); return; }
      handleActionError(cause, '방화벽 켜기'); setSubmitting(false); setAction('firewall-error');
    }
  }

  async function setFirewallState(enabled: boolean) {
    if (readOnly || !networkGrn || !demoMode) return;
    setSubmitting(true);
    setError('');
    setAction(enabled ? 'firewall-enable-loading' : 'firewall-disable-loading');
    try {
      await new Promise(resolve => window.setTimeout(resolve, 300));
      if (consumeDemoFailure('vm-firewall')) throw new DemoSimulatedError('vm-firewall');
      await setFirewallEnabled(networkGrn, enabled);
      finishAction();
      setNotice(enabled ? '방화벽을 켰습니다.' : '방화벽을 껐습니다. 모든 수신 접속이 허용됩니다.');
      reload();
    } catch (cause) {
      handleActionError(cause, enabled ? '방화벽 켜기' : '방화벽 끄기');
      setSubmitting(false);
      setAction(enabled ? 'firewall-enable-error' : 'firewall-disable-error');
    }
  }

  function toggleFirewall() {
    if (readOnly || !demoMode || !rules.value || submitting) return;
    if (firewallEnabled) setAction('firewall-disable-confirm');
    else void setFirewallState(true);
  }

  async function submitDomain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly || !networkGrn) return;
    const subdomain = domainForm.subdomain.trim();
    if (!/^[a-z0-9-]{1,63}$/.test(subdomain)) { setError('서브도메인은 영문 소문자, 숫자, 하이픈으로 1~63자 입력해 주세요.'); return; }
    if (!Number.isInteger(expectedInternalPort) || expectedInternalPort < 1 || expectedInternalPort > 65535) { setError('내부 포트는 1부터 65535 사이의 숫자여야 합니다.'); return; }
    if (demoMode) {
      const [vmRepository, networkRepository] = await Promise.all([
        import('../../entities/vm'),
        import('../../entities/network/model/demoNetworkStore'),
      ]);
      const otherSubdomains = vmRepository.getDemoVmState().vms
        .filter(vm => vm.grn !== networkGrn)
        .flatMap(vm => networkRepository.getDemoNetworkState(vm.grn).domains.map(domain => domain.subdomain));
      const validationError = networkRepository.getDemoDomainValidationError(networkGrn, subdomain, expectedInternalPort, otherSubdomains);
      if (validationError) { setError(validationError); return; }
    }
    if (demoMode && !isDemoMode()) {
      setError('목데이터 모드가 종료되었습니다. 화면을 새로고침해 주세요.');
      return;
    }
    setSubmitting(true); setError('');
    try {
      const result = await createDomain(networkGrn, { subdomain, internal_port: expectedInternalPort });
      setNotice(result.sync_status === 'pending' ? 'HTTPS Domain 연결을 기다리고 있습니다.' : 'HTTPS Domain을 연결했습니다.');
      if (demoMode && result.sync_status === 'pending') setDomainDetailsId(result.id);
      finishAction();
      reload();
    } catch (cause) {
      if (demoMode && cause instanceof Error) setError(cause.message);
      else handleActionError(cause, 'Domain 추가');
      setSubmitting(false);
    }
  }

  async function retryDomain(domain: Domain) {
    if (readOnly || !networkGrn || !demoMode) return;
    setError('');
    setSubmitting(true);
    try {
      const { demoRetryDomain } = await import('../../entities/network/model/demoNetworkStore');
      demoRetryDomain(networkGrn, domain.id);
      reload();
    } catch (cause) {
      handleActionError(cause, 'HTTPS 다시 연결');
    } finally {
      setSubmitting(false);
    }
  }

  async function restoreDefaults() {
    if (readOnly || !networkGrn) return;
    setSubmitting(true); setError('');
    try {
      const result = await restoreDefaultPortForwards(networkGrn);
      setNotice(result.restored ? `기본 포트 ${result.restored}개를 복원했습니다.` : '기본 포트가 이미 모두 있습니다.');
      finishAction(); reload();
    } catch (cause) { handleActionError(cause, '기본 포트 복원'); setSubmitting(false); }
  }

  async function confirmDelete() {
    if (readOnly || !networkGrn || !confirmTarget) return;
    setSubmitting(true); setError('');
    try {
      if (confirmTarget.kind === 'port') await deletePortForward(networkGrn, confirmTarget.value.id);
      else if (confirmTarget.kind === 'rule') await deleteFirewallRule(networkGrn, confirmTarget.value.id);
      else await deleteDomain(networkGrn, confirmTarget.value.id);
      setNotice(`${confirmTarget.kind === 'port' ? '외부 접속 포트' : confirmTarget.kind === 'rule' ? '방화벽 규칙' : 'HTTPS Domain'}을 삭제했습니다.`);
      finishAction(); reload();
    } catch (cause) { handleActionError(cause, '삭제'); setSubmitting(false); }
  }

  const openAction = (kind: ActionKind) => { setAction(kind); setError(''); setSubmitting(false); };

  const publicHost = ports.value?.public_host;
  const userName = demoVm?.owner === 'team' ? '윤채원' : user?.name ?? '사용자';

  if (demoMode && routeTeamId && !getDemoTeam(routeTeamId)) {
    return <Navigate to="/teams" replace />;
  }
  if (demoMode && !demoVm) {
    const deleted = findDeletedDemoVm(vmState, vmGrn, routeTeamId);
    return <VmUnavailablePage teamId={routeTeamId ?? deleted?.teamId} deleted={deleted} />;
  }
  if (demoMode && demoVm?.owner === 'team' && !routeTeamId && demoVm.teamId) {
    return <Navigate to={`/teams/${encodeURIComponent(demoVm.teamId)}/vms/${encodeURIComponent(demoVm.grn)}/network`} replace />;
  }

  return (
    <StudentShell
      activeItem="home"
      scopeLabel={teamId && demoVm?.owner === 'team' ? `${demoVm.teamName ?? '팀'} · 일반 팀원` : '내 Resources'}
      teamScopeId={teamId}
      userName={userName}
      scopeDisabled
      scopeDisabledReason={teamId ? '팀 VM Network 화면에서는 현재 팀 범위를 유지합니다.' : 'VM 소유 범위 정보가 제공되지 않아 범위를 변경할 수 없습니다.'}
      onNavigate={navigateFromShell}
      onCreateTeam={() => navigate('/teams/new')}
      onOpenStatus={() => navigate('/status')}
      onSelectScope={() => undefined}
      onSearch={() => undefined}
      onOpenNotifications={() => undefined}
      hasUnsavedInput={hasUnsavedInput}
    >
      <Page>
        <Breadcrumb to={teamId ? `/teams/${encodeURIComponent(teamId)}` : '/'}>{teamId && demoVm?.owner === 'team' ? `${demoVm.teamName ?? '팀'} / 팀 Resources` : '워크스페이스 / 내 Resources'}</Breadcrumb>
        <Heading>
          <PageTitle>{demoVm?.name ?? 'VM Network'}</PageTitle>
          <Lead>{demoVm ? (demoVm.status === 'running' ? '실행 중 · ' : demoVm.status === 'stopped' ? '정지됨 · ' : '생성 대기 중 · ') : ''}외부 접속과 트래픽 규칙 관리</Lead>
        </Heading>
        <Tabs aria-label="VM navigation">
          <Tab to={demoNavigationAvailable ? resourceBase : fallbackNetworkPath} aria-disabled={!demoNavigationAvailable} title={!demoNavigationAvailable ? 'VM 개요 API 계약이 없어 이 화면은 아직 연결되지 않았습니다.' : undefined} onClick={!demoNavigationAvailable ? event => event.preventDefault() : undefined}>개요</Tab>
          <Tab to={demoNavigationAvailable ? `${resourceBase}/monitoring` : fallbackNetworkPath} aria-disabled={!demoNavigationAvailable} title={!demoNavigationAvailable ? 'VM Monitoring API 계약이 없어 이 화면은 아직 연결되지 않았습니다.' : undefined} onClick={!demoNavigationAvailable ? event => event.preventDefault() : undefined}>Monitoring</Tab>
          <Tab to={fallbackNetworkPath} $active>Network</Tab>
          <Tab to={demoNavigationAvailable ? `${resourceBase}/snapshots` : fallbackNetworkPath} aria-disabled={!demoNavigationAvailable} title={!demoNavigationAvailable ? 'VM Snapshot API 계약이 없어 이 화면은 아직 연결되지 않았습니다.' : undefined} onClick={!demoNavigationAvailable ? event => event.preventDefault() : undefined}>Snapshot</Tab>
          <Tab to={demoNavigationAvailable ? `${resourceBase}/settings` : fallbackNetworkPath} aria-disabled={!demoNavigationAvailable} title={!demoNavigationAvailable ? 'VM 설정 API 계약이 없어 이 화면은 아직 연결되지 않았습니다.' : undefined} onClick={!demoNavigationAvailable ? event => event.preventDefault() : undefined}>설정</Tab>
        </Tabs>

        <FirewallStatusPanel
          firewallApplying={firewallApplying}
          applyingRuleCount={applyingRuleCount}
          demoMode={demoMode}
          busy={busy}
          rules={rules.value}
          firewallEnabled={firewallEnabled}
          readOnly={readOnly}
          submitting={submitting}
          ruleRemaining={ruleRemaining}
          toggleFirewall={toggleFirewall}
          openAction={openAction}
        />
        {!(ports.error && rules.error && domains.error) && <Banner>
          <Octicon name="info" size={20} aria-hidden="true" />
          <BannerText>
            <strong>접속 경로와 허용 규칙을 따로 관리합니다</strong>
            <BannerCaption>외부 접속 포트와 HTTPS Domain은 들어오는 길을 만들고, 방화벽은 들어온 트래픽을 거릅니다.</BannerCaption>
          </BannerText>
        </Banner>}
        {notice && <Banner role="status"><Octicon name="check-circle" size={20} /><BannerText>{notice}</BannerText></Banner>}

        <PortForwardSection
          ports={ports}
          demoMode={demoMode}
          busy={busy}
          readOnly={readOnly}
          customPortCount={customPortCount}
          portsRemaining={portsRemaining}
          publicHost={publicHost}
          reload={reload}
          setAction={setAction}
          setError={setError}
          setNotice={setNotice}
          setConfirmTarget={setConfirmTarget}
          openAction={openAction}
        />

        <FirewallSection
          rules={rules}
          demoMode={demoMode}
          busy={busy}
          refreshing={refreshing}
          readOnly={readOnly}
          firewallEnabled={firewallEnabled}
          firewallApplying={firewallApplying}
          firewallAllowRuleCount={firewallAllowRuleCount}
          ruleRemaining={ruleRemaining}
          internalIp={demoVm?.internalIp}
          reload={reload}
          toggleFirewall={toggleFirewall}
          openAction={openAction}
          setError={setError}
          setConfirmTarget={setConfirmTarget}
        />

        <DomainSection
          domains={domains}
          demoMode={demoMode}
          busy={busy}
          readOnly={readOnly}
          domainRemaining={domainRemaining}
          reload={reload}
          openAction={openAction}
          setDomainDetailsId={setDomainDetailsId}
          setError={setError}
          setNotice={setNotice}
          setConfirmTarget={setConfirmTarget}
        />

      </Page>

      {action === 'port' && <DialogFrame title="외부 접속 포트 추가" onClose={finishAction}>
        <PortAddDialogBody ports={ports} portForm={portForm} setPortForm={setPortForm} error={error} submitting={submitting} submitPort={submitPort} finishAction={finishAction} />
      </DialogFrame>}

      {action === 'rule' && <DialogFrame title="방화벽 규칙 추가" onClose={finishAction}>
        <RuleAddDialogBody ruleForm={ruleForm} setRuleForm={setRuleForm} internalIp={demoVm?.internalIp} error={error} submitting={submitting} submitRule={submitRule} finishAction={finishAction} />
      </DialogFrame>}

      {action === 'firewall-confirm' && <DialogFrame title="방화벽을 켜고 규칙을 추가하시겠습니까?" onClose={finishAction}>
        <FirewallConfirmDialogBody
          ruleForm={ruleForm}
          setRuleForm={setRuleForm}
          demoMode={demoMode}
          ports={ports}
          autoAllowOpenPorts={autoAllowOpenPorts}
          setAutoAllowOpenPorts={setAutoAllowOpenPorts}
          error={error}
          setAction={setAction}
          confirmFirewallRule={confirmFirewallRule}
        />
      </DialogFrame>}

      {action === 'firewall-error' && <DialogFrame title="방화벽을 켜지 못했습니다" onClose={finishAction}>
        <FirewallErrorDialogBody error={error} finishAction={finishAction} confirmFirewallRule={confirmFirewallRule} />
      </DialogFrame>}

      {action === 'firewall-disable-confirm' && <DialogFrame title="방화벽을 끄시겠습니까?" onClose={finishAction}>
        <FirewallDisableConfirmDialogBody finishAction={finishAction} setFirewallState={setFirewallState} />
      </DialogFrame>}

      {action === 'firewall-enable-error' && <DialogFrame title="방화벽을 켜지 못했습니다" onClose={finishAction}>
        <FirewallEnableErrorDialogBody firewallAllowRuleCount={firewallAllowRuleCount} error={error} finishAction={finishAction} setFirewallState={setFirewallState} />
      </DialogFrame>}

      {action === 'firewall-disable-loading' && <DialogFrame title="방화벽을 끄는 중입니다" onClose={() => { if (!submitting) finishAction(); }}>
        <FirewallDisableLoadingDialogBody />
      </DialogFrame>}

      {action === 'firewall-disable-error' && <DialogFrame title="방화벽을 끄지 못했습니다" onClose={finishAction}>
        <FirewallDisableErrorDialogBody firewallAllowRuleCount={firewallAllowRuleCount} error={error} finishAction={finishAction} setFirewallState={setFirewallState} />
      </DialogFrame>}

      {action === 'domain' && <DialogFrame title="HTTPS Domain 추가" onClose={finishAction}>
        <DomainAddDialogBody domains={domains} domainForm={domainForm} setDomainForm={setDomainForm} error={error} submitting={submitting} submitDomain={submitDomain} finishAction={finishAction} />
      </DialogFrame>}

      {action === 'restore' && <DialogFrame title="기본 포트를 복원할까요?" onClose={finishAction}>
        <RestoreDefaultsDialogBody error={error} submitting={submitting} restoreDefaults={restoreDefaults} finishAction={finishAction} />
      </DialogFrame>}

      {domainDetails && !confirmTarget && <DialogFrame title={domainDetails.sync_status === 'pending' ? 'HTTPS 다시 연결 중 · 2/3' : 'HTTPS 연결에 실패했습니다'} onClose={() => setDomainDetailsId(undefined)}>
        <DomainDetailsDialogBody
          domainDetails={domainDetails}
          error={error}
          readOnly={readOnly}
          submitting={submitting}
          setDomainDetailsId={setDomainDetailsId}
          setConfirmTarget={setConfirmTarget}
          retryDomain={retryDomain}
        />
      </DialogFrame>}
      {confirmTarget && <DialogFrame title={
        confirmTarget.kind === 'port' && confirmTarget.value.kind === 'ssh'
          ? 'SSH 기본 포트를 삭제하시겠습니까?'
          : confirmTarget.kind === 'rule'
            ? '방화벽 규칙을 삭제하시겠습니까?'
            : confirmTarget.kind === 'domain' && confirmTarget.value.sync_status === 'failed'
              ? '동기화에 실패한 Domain을 삭제하시겠습니까?'
              : '삭제할까요?'
      } onClose={() => setConfirmTarget(null)}>
        <DeleteConfirmDialogBody
          confirmTarget={confirmTarget}
          internalIp={demoVm?.internalIp}
          firewallEnabled={firewallEnabled}
          error={error}
          submitting={submitting}
          setConfirmTarget={setConfirmTarget}
          confirmDelete={confirmDelete}
        />
      </DialogFrame>}
    </StudentShell>
  );
}
