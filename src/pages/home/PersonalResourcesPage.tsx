import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { listPersonalApps, type AppSummary } from '../../entities/app';
import { listDatabases, type DatabaseSummary } from '../../entities/database';
import { getMyQuota, type MyQuota } from '../../entities/quota';
import { getSessionUser } from '../../entities/session';
import { listMyTeams, type TeamSummary } from '../../entities/team';
import type { DemoHomeState, DemoVmCreateFailure } from '../../entities/home';
import type { DemoVm } from '../../entities/vm';
import { DemoVmExtensionDialog, useDemoVmExtension } from '../../features/vm-extension';
import { consumeDemoFailure, DEMO_DATABASE_STATE_CHANGE_EVENT, DEMO_SERVERLESS_STATE_CHANGE_EVENT, isDemoMode, simulateDemoRequest } from '../../shared/demo';
import { Button } from '../../shared/ui/controls';
import { Banner } from '../../shared/ui/feedback';
import { Octicon } from '../../shared/ui/icons';
import { StudentShell, type StudentNavigationKey } from '../../widgets/student-shell';
import { Breadcrumb, PageTitle } from '../../shared/ui/typography';
// 스타일 모듈은 위 공용 모듈 뒤에 불러와야 styled-components 주입 순서가 분리 전과 같다.
import { Heading, Notice, Page, Sections } from './styles';
import {
  initialLoadable,
  isGraduationNoticeDue,
  teamRoleLabel,
  withPersonalVmQuota,
  type CancelDialogState,
  type DemoLoadState,
  type GraduationNotice,
  type Loadable,
} from './homeModel';
import { AppsSection } from './AppsSection';
import { DatabaseSection } from './DatabaseSection';
import { FirstVisitGuide } from './FirstVisitGuide';
import { GraduationNoticeDialog, VmCancelDialog } from './HomeDialogs';
import { HomeLoadingState } from './HomeLoadingState';
import { ServerlessSection } from './ServerlessSection';
import { VmCreateFailureCard } from './VmCreateFailureCard';
import { VmExpiryBanner } from './VmExpiryBanner';
import { VmSection } from './VmSection';
import { VmWorkQueue } from './VmWorkQueue';

export default function PersonalResourcesPage() {
  const navigate = useNavigate();
  const demoMode = isDemoMode();
  const user = getSessionUser();
  const [demoHome, setDemoHome] = useState<DemoHomeState | null>(null);
  const [initializingVms, setInitializingVms] = useState<string[]>([]);
  const [demoVms, setDemoVms] = useState<DemoVm[]>([]);
  const [expiringPersonalVmId, setExpiringPersonalVmId] = useState<string | null>(null);
  const [personalExtensionNotice, setPersonalExtensionNotice] = useState('');
  const [personalExtensionError, setPersonalExtensionError] = useState('');
  const [cancelDialog, setCancelDialog] = useState<CancelDialogState | null>(null);
  const [cancelError, setCancelError] = useState('');
  const [apps, setApps] = useState<Loadable<AppSummary[]>>(initialLoadable);
  const [databases, setDatabases] = useState<Loadable<DatabaseSummary[]>>(initialLoadable);
  const [databaseFunctions, setDatabaseFunctions] = useState<Record<string, string[]>>({});
  const [quota, setQuota] = useState<Loadable<MyQuota>>(initialLoadable);
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState(false);
  const [teamsRetryKey, setTeamsRetryKey] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [demoLoad, setDemoLoad] = useState<DemoLoadState>('loading');
  const [firstVisitGuess, setFirstVisitGuess] = useState(false);
  const [graduationNotice, setGraduationNotice] = useState<GraduationNotice | null>(null);
  const [vmCreateFailureError, setVmCreateFailureError] = useState('');
  const vmExtension = useDemoVmExtension({
    onStateChange: state => setDemoVms(state.vms.filter(vm => vm.owner === 'personal')),
    onExtended: vm => setPersonalExtensionNotice(`${vm.name} 사용 기간을 14일 연장했습니다.`),
    onError: setPersonalExtensionError,
  });

  const load = useCallback(async (signal: AbortSignal) => {
    if (demoMode) {
      setDemoLoad(current => current === 'ready' ? current : 'loading');
      const [demo, vmRepository, appRepository, serverlessRepository, databaseRepository, workflows] = await Promise.all([
        import('../../entities/home'),
        import('../../entities/vm'),
        import('../../entities/app/demo'),
        import('../../entities/serverless'),
        import('../../entities/database/demo'),
        import('../../entities/demo-workflows'),
      ]);
      await serverlessRepository.loadDemoServerlessState();
      if (signal.aborted) return;
      // ?demoError=vm-create: 자원 부족으로 실패한 VM 생성 요청을 홈 배너로 보여준다.
      if (consumeDemoFailure('vm-create')) demo.recordDemoVmCreateFailure(demo.demoVmCreateFailureSeed);
      const vmState = vmRepository.getDemoVmState();
      const personalVms = vmState.vms.filter(vm => vm.owner === 'personal');
      const personalFunctions = serverlessRepository.getDemoServerlessFunctions();
      const firstVisit = demo.isDemoWorkspaceFirstVisit();
      setFirstVisitGuess(firstVisit);
      try {
        await simulateDemoRequest('home', signal);
      } catch {
        if (!signal.aborted) setDemoLoad('error');
        return;
      }
      if (signal.aborted) return;
      const homeState = demo.getDemoHomeState();
      setExpiringPersonalVmId(personalVms.find(vm => vm.id === 'portfolio-api' && vm.status !== 'queued')?.id ?? null);
      const graduationDate = workflows.getDemoGraduationDate();
      const forceGraduationNotice = consumeDemoFailure('graduation');
      setGraduationNotice(forceGraduationNotice || (isGraduationNoticeDue(graduationDate) && homeState?.graduationNoticeDismissedFor !== graduationDate)
        ? { date: graduationDate, vmCount: personalVms.filter(vm => vm.status !== 'queued').length, functionCount: personalFunctions.length }
        : null);
      setDemoHome(homeState ? {
        ...homeState,
        firstVisit,
        functions: personalFunctions.map(fn => ({
          id: fn.id,
          name: fn.name,
          runtime: fn.runtime === 'javascript' ? 'JavaScript' : fn.runtime === 'typescript' ? 'TypeScript' : 'Python',
          status: fn.active ? 'active' : 'paused',
          executionsToday: fn.runs.length,
          description: fn.description,
          expiresAt: fn.expiresAt,
        })),
      } : null);
      setDemoVms(personalVms);
      setInitializingVms(personalVms.filter(vmRepository.isDemoVmInitializing).map(vm => vm.id));
      setApps({ value: appRepository.getDemoAppSummaries({ type: 'user', id: 'demo-student', name: '김지민' }), loading: false, error: false });
      const personalDatabases = databaseRepository.listDemoDatabases('me');
      setDatabaseFunctions(Object.fromEntries(personalDatabases.map(database => [database.grn, databaseRepository.getDemoDatabaseConnectedFunctions(database.grn)])));
      setDatabases({ value: personalDatabases, loading: false, error: false });
      const serverlessQuota = serverlessRepository.getDemoServerlessQuota();
      const appQuota = appRepository.getDemoAppQuota(appRepository.demoPersonalAppOwner);
      setQuota({
        value: {
          ...demo.demoHomeQuota,
          db: databaseRepository.getDemoDatabaseQuota().db,
          vm: withPersonalVmQuota(demo.demoHomeQuota.vm, vmState.personalQuota),
          fn: serverlessQuota,
          app: {
            ...demo.demoHomeQuota.app,
            count: { used: appQuota.count, limit: appQuota.limit },
            memory_mb: { used: appQuota.usedMemory, limit: appRepository.demoAppMemoryLimit },
            always_on: { ...demo.demoHomeQuota.app.always_on, used: appQuota.alwaysOn },
          },
        },
        loading: false,
        error: false,
      });
      setDemoLoad('ready');
      return;
    }
    const jobs = [
      listPersonalApps({ signal }).then(value => { if (!signal.aborted) setApps({ value, loading: false, error: false }); }).catch(() => { if (!signal.aborted) setApps({ value: null, loading: false, error: true }); }),
      listDatabases({ owner: 'me', signal }).then(value => { if (!signal.aborted) setDatabases({ value, loading: false, error: false }); }).catch(() => { if (!signal.aborted) setDatabases({ value: null, loading: false, error: true }); }),
      getMyQuota(signal).then(value => { if (!signal.aborted) setQuota({ value, loading: false, error: false }); }).catch(() => { if (!signal.aborted) setQuota({ value: null, loading: false, error: true }); }),
    ];
    setApps(current => ({ ...current, loading: true, error: false }));
    setDatabases(current => ({ ...current, loading: true, error: false }));
    setQuota(current => ({ ...current, loading: true, error: false }));
    await Promise.all(jobs);
  }, [demoMode]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, retryKey]);

  useEffect(() => {
    if (!demoMode) return;
    const refresh = () => setRetryKey(value => value + 1);
    window.addEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
    window.addEventListener(DEMO_SERVERLESS_STATE_CHANGE_EVENT, refresh);
    return () => {
      window.removeEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, refresh);
      window.removeEventListener(DEMO_SERVERLESS_STATE_CHANGE_EVENT, refresh);
    };
  }, [demoMode]);

  useEffect(() => {
    if (demoMode) {
      let cancelled = false;
      void import('../../entities/team/demo').then(repository => {
        if (cancelled) return;
        setTeams(repository.listDemoTeams());
        setTeamsError(false);
        setTeamsLoading(false);
      });
      return () => { cancelled = true; };
    }
    const controller = new AbortController();
    setTeamsLoading(true);
    void listMyTeams(controller.signal)
      .then(value => {
        if (controller.signal.aborted) return;
        setTeams(value);
        setTeamsError(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setTeams([]);
        setTeamsError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setTeamsLoading(false);
      });
    return () => controller.abort();
  }, [demoMode, teamsRetryKey]);

  const scopeOptions = useMemo(() => [
    {
      id: 'personal',
      label: '내 Resources',
      selected: true,
      onSelect: () => navigate('/'),
    },
    ...teams.map(team => ({
      id: team.id,
      label: `${team.name} · ${teamRoleLabel[team.my_role]}`,
      selected: false,
      onSelect: () => navigate(`/teams/${encodeURIComponent(team.id)}`),
    })),
  ], [demoMode, navigate, teams]);

  const onNavigate = (item: Exclude<StudentNavigationKey, 'none'>) => {
    if (item === 'home') navigate('/');
    else if (item === 'database') navigate('/databases');
    else if (item === 'apps') navigate('/apps');
    else if (item === 'team') navigate('/teams');
    else if (item === 'settings') navigate('/settings');

    return ['home', 'database', 'apps', 'team', 'settings'].includes(item);
  };

  const personalVmQuota = quota.value?.vm;
  const personalVmCreateReason = !personalVmQuota
    ? quota.loading ? '개인 VM 할당량을 확인하고 있습니다.' : '개인 VM 할당량 정보를 확인할 수 없습니다.'
    : personalVmQuota.vcpu.limit !== null && personalVmQuota.vcpu.used + 1 > personalVmQuota.vcpu.limit
      ? '개인 vCPU 할당량이 부족합니다.'
      : personalVmQuota.ram_gb.limit !== null && personalVmQuota.ram_gb.used + 1 > personalVmQuota.ram_gb.limit
        ? '개인 RAM 할당량이 부족합니다.'
        : personalVmQuota.ssd_gb.limit !== null && personalVmQuota.ssd_gb.used + 10 > personalVmQuota.ssd_gb.limit
          ? '개인 SSD 할당량이 부족합니다.'
          : undefined;
  const personalVmCreateDisabled = !demoMode || Boolean(personalVmCreateReason);
  const queuedPersonalVms = demoVms.filter(vm => vm.status === 'queued');
  const hasPendingDemoRequests = queuedPersonalVms.some(vm => vm.requestedAtMs !== undefined);
  useEffect(() => {
    if (!demoMode || !hasPendingDemoRequests) return;
    const timer = window.setInterval(async () => {
      const vmRepository = await import('../../entities/vm');
      const vms = vmRepository.getDemoVmState().vms.filter(vm => vm.owner === 'personal');
      setDemoVms(vms);
      setInitializingVms(vms.filter(vmRepository.isDemoVmInitializing).map(vm => vm.id));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [demoMode, hasPendingDemoRequests]);
  const activePersonalVms = demoVms.filter(vm => vm.status !== 'queued');
  const expiringPersonalVm = demoVms.find(vm => vm.id === expiringPersonalVmId && vm.status !== 'queued');
  const initialExpiry = expiringPersonalVm?.expiresAt === '2026.10.03 14:00 (KST)';

  async function cancelQueuedVm(vmId: string) {
    if (!demoMode) return;
    const repository = await import('../../entities/vm');
    const latest = repository.getDemoVmState();
    const target = latest.vms.find(vm => vm.id === vmId && vm.owner === 'personal');
    if (target?.status === 'queued' && !repository.isDemoVmInitializing(target) && !repository.cancelDemoVmCreateRequest(vmId)) {
      setCancelError('생성 요청을 취소하지 못했습니다. 다시 시도해 주세요.');
      return;
    }

    const refreshed = repository.getDemoVmState();
    setDemoVms(refreshed.vms.filter(vm => vm.owner === 'personal'));
    setQuota(current => current.value ? {
      ...current,
      value: {
        ...current.value,
        vm: withPersonalVmQuota(current.value.vm, refreshed.personalQuota),
      },
    } : current);
    setCancelError('');
    setCancelDialog(target && (target.status !== 'queued' || repository.isDemoVmInitializing(target)) ? { phase: 'started' } : null);
  }

  const vmCreateFailure = demoMode ? demoHome?.vmCreateFailure ?? null : null;

  async function dismissVmCreateFailure() {
    const repository = await import('../../entities/home');
    repository.clearDemoVmCreateFailure();
    setVmCreateFailureError('');
    setDemoHome(current => current ? { ...current, vmCreateFailure: null } : current);
  }

  async function editFailedVmCreate(failure: DemoVmCreateFailure) {
    const vmRepository = await import('../../entities/vm');
    vmRepository.saveDemoVmDraft('personal', failure);
    await dismissVmCreateFailure();
    void navigate('/vms/new');
  }

  async function retryFailedVmCreate(failure: DemoVmCreateFailure) {
    const vmRepository = await import('../../entities/vm');
    const state = vmRepository.getDemoVmState();
    const quota = state.personalQuota;
    if (quota.cpu + failure.cpu > quota.cpuLimit || quota.memory + failure.memory > quota.memoryLimit || quota.disk + failure.disk > quota.diskLimit) {
      setVmCreateFailureError('지금도 사용 가능한 자원이 부족합니다. 설정을 바꾸거나 잠시 후 다시 시도해 주세요.');
      return;
    }
    let next: typeof state;
    try {
      ({ state: next } = vmRepository.makeDemoVm(state, failure, 'personal'));
    } catch (error) {
      setVmCreateFailureError(error instanceof Error ? error.message : 'VM을 만들 수 없습니다.');
      return;
    }
    if (!vmRepository.saveDemoVmState(next)) {
      setVmCreateFailureError('생성 요청을 다시 보내지 못했습니다. 다시 시도해 주세요.');
      return;
    }
    await dismissVmCreateFailure();
    setRetryKey(value => value + 1);
  }

  async function closeGraduationNotice(openDocs: boolean) {
    if (graduationNotice) {
      const repository = await import('../../entities/home');
      repository.dismissDemoGraduationNotice(graduationNotice.date);
    }
    setGraduationNotice(null);
    if (openDocs) void navigate('/help');
  }

  const retry = () => setRetryKey(value => value + 1);
  const demoLoading = demoMode && demoLoad !== 'ready';
  const showFirstVisit = demoMode && (demoLoading ? firstVisitGuess : Boolean(demoHome?.firstVisit));

  return (
    <StudentShell
      activeItem="home"
      scopeLabel="내 Resources"
      scopeOptions={scopeOptions}
      userName={user?.name ?? '사용자'}
      onNavigate={onNavigate}
      onCreateTeam={() => navigate('/teams/new')}
      onOpenStatus={() => navigate('/status')}
      onSelectScope={() => undefined}
      onSearch={() => undefined}
      onOpenNotifications={() => undefined}
    >
      <Page>
        <Breadcrumb>워크스페이스 / 내 Resources</Breadcrumb>
        <Heading>
          <PageTitle>{showFirstVisit ? '첫 프로젝트를 시작해 보시겠습니까?' : '내 Resources'}</PageTitle>
          {!showFirstVisit && <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled={personalVmCreateDisabled} title={personalVmCreateReason ?? (!demoMode ? 'VM API 계약이 확인된 뒤 사용할 수 있습니다' : undefined)} onClick={() => navigate('/vms/new')}>VM 만들기</Button>}
        </Heading>

        {demoLoading ? <HomeLoadingState demoLoad={demoLoad} showFirstVisit={showFirstVisit} retry={retry} /> : <>
        {!demoMode && <Notice role="note">
          <Octicon name="info" size={16} aria-hidden="true" />
          <span>VM과 Serverless의 개인 자원 목록 API가 없어 실제 자원 카드는 표시되지 않습니다. 할당량은 계약된 API에서 불러오며 Database와 Apps 목록도 실제 데이터를 사용합니다.</span>
          <Button variant="ghost" onClick={() => setRetryKey(value => value + 1)}>새로고침</Button>
        </Notice>}
        {teamsError && <div role="alert">
          <Banner
            title="팀 목록을 불러오지 못했습니다"
            description="팀이 없는 상태와 구분할 수 있도록 팀 범위는 표시하지 않습니다. 개인 Resources는 계속 이용할 수 있습니다."
            tone="danger"
            icon={<Octicon name="alert" size={20} />}
            action={<Button variant="secondary" disabled={teamsLoading} onClick={() => setTeamsRetryKey(value => value + 1)}>{teamsLoading ? '불러오는 중…' : '팀 다시 불러오기'}</Button>}
          />
        </div>}

        {vmCreateFailure && <VmCreateFailureCard
          vmCreateFailure={vmCreateFailure}
          vmCreateFailureError={vmCreateFailureError}
          dismissVmCreateFailure={dismissVmCreateFailure}
          editFailedVmCreate={editFailedVmCreate}
          retryFailedVmCreate={retryFailedVmCreate}
        />}

        {demoMode && !demoHome?.firstVisit && expiringPersonalVm && <VmExpiryBanner
          expiringPersonalVm={expiringPersonalVm}
          personalExtensionNotice={personalExtensionNotice}
          initialExpiry={initialExpiry}
          navigate={navigate}
          onExtend={() => {
            setPersonalExtensionError('');
            void vmExtension.extend(expiringPersonalVm.id);
          }}
        />}
        {demoMode && personalExtensionError && <Notice role="alert">{personalExtensionError}</Notice>}

        {demoMode && demoHome?.firstVisit ? <FirstVisitGuide personalVmCreateDisabled={personalVmCreateDisabled} personalVmCreateReason={personalVmCreateReason} navigate={navigate} /> : <Sections>
          {demoMode && queuedPersonalVms.length > 0 && <VmWorkQueue
            queuedPersonalVms={queuedPersonalVms}
            initializingVms={initializingVms}
            navigate={navigate}
            onRequestCancel={vm => {
              setCancelError('');
              setCancelDialog({ phase: 'confirm', id: vm.id, name: vm.name });
            }}
          />}
          <VmSection
            demoMode={demoMode}
            quota={quota}
            activePersonalVms={activePersonalVms}
            personalVmCreateDisabled={personalVmCreateDisabled}
            personalVmCreateReason={personalVmCreateReason}
            navigate={navigate}
          />

          <ServerlessSection demoMode={demoMode} demoHome={demoHome} quota={quota} navigate={navigate} />

          <DatabaseSection demoMode={demoMode} quota={quota} databases={databases} databaseFunctions={databaseFunctions} navigate={navigate} retry={retry} />

          <AppsSection demoMode={demoMode} quota={quota} apps={apps} navigate={navigate} retry={retry} />
        </Sections>}
        </>}
      </Page>
      {demoMode && vmExtension.confirmation && <DemoVmExtensionDialog
        key={JSON.stringify(vmExtension.confirmation)}
        initialPurpose={vmExtension.confirmation.purpose}
        extensionCount={vmExtension.confirmation.extensionCount}
        error={vmExtension.error}
        onConfirm={vmExtension.confirm}
        onDismiss={vmExtension.dismiss}
      />}
      {demoMode && demoLoad === 'ready' && graduationNotice && !cancelDialog && !vmExtension.confirmation && <GraduationNoticeDialog graduationNotice={graduationNotice} closeGraduationNotice={closeGraduationNotice} />}
      {demoMode && cancelDialog && <VmCancelDialog cancelDialog={cancelDialog} cancelError={cancelError} onClose={() => setCancelDialog(null)} cancelQueuedVm={cancelQueuedVm} />}
    </StudentShell>
  );
}
