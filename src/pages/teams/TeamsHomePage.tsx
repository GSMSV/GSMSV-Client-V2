import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { getTeam, listMyTeams, type TeamDetail, type TeamSummary } from '../../entities/team';
import type { DemoVm } from '../../entities/vm';
import { getSessionUser } from '../../entities/session';
import { isDemoMode, simulateDemoRequest } from '../../shared/demo';
import type { DemoTeamDetail } from '../../entities/team/demo';
import { listTeamInvitations, type TeamInvitation } from '../../features/team/manage-invitations';
import { Button } from '../../shared/ui/controls';
import { Banner, ErrorCard } from '../../shared/ui/feedback';
import { Octicon } from '../../shared/ui/icons';
import { StudentShell, type StudentNavigationKey } from '../../widgets/student-shell';
import { Breadcrumb, Lead, PageTitle } from '../../shared/ui/typography';
import { TeamHomeDialogs } from './TeamHomeDialogs';
import { TeamServicesSection } from './TeamServicesSection';
import { Actions, Heading, MemberCount, Page, PendingVmCard, PendingVmCopy, TeamWarning, TitleBlock } from './teamsHomeStyles';
import { formatKoreanDate, getStatusMessage, initialLoadable, quotaState, roleLabel, type Loadable } from './teamsHomeModel';
import { TeamsEmptyState } from './TeamsEmptyState';
import { TeamHomeSkeleton } from './TeamHomeSkeleton';
import { TeamPendingStats } from './TeamPendingStats';
import { TeamPendingMembersSection } from './TeamPendingMembersSection';
import { TeamQuotaSection } from './TeamQuotaSection';
import { TeamVmSection } from './TeamVmSection';
import { TeamMembersSection } from './TeamMembersSection';

export interface TeamsHomePageProps {
  /** Optional active team selected by the app shell or a team route. */
  teamId?: string;
}

export default function TeamsHomePage({ teamId }: TeamsHomePageProps) {
  const navigate = useNavigate();
  const user = getSessionUser();
  const [teams, setTeams] = useState<Loadable<TeamSummary[]>>(initialLoadable);
  const [detail, setDetail] = useState<Loadable<TeamDetail>>(initialLoadable);
  const [pendingInvitations, setPendingInvitations] = useState<Loadable<TeamInvitation[]>>(initialLoadable);
  const [demoTeamVms, setDemoTeamVms] = useState<DemoVm[]>([]);
  const [demoVmQuota, setDemoVmQuota] = useState<TeamDetail['quota']>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(teamId ?? null);
  const [retryKey, setRetryKey] = useState(0);
  const [showQuotaRequest, setShowQuotaRequest] = useState(false);
  // null = 아직 확인 전. 확인 전에는 버튼을 눌러 중복 요청하지 못하게 막는다.
  const [quotaRequestSent, setQuotaRequestSent] = useState<boolean | null>(null);
  const [dismissedDecision, setDismissedDecision] = useState<string | null>(null);
  const demoMode = isDemoMode();

  useEffect(() => {
    if (!demoMode || !selectedTeamId) { setQuotaRequestSent(false); return; }
    setQuotaRequestSent(null);
    let cancelled = false;
    void import('../../entities/team/demo').then(({ listDemoTeamQuotaRequests }) => {
      if (!cancelled) setQuotaRequestSent(listDemoTeamQuotaRequests(selectedTeamId).length > 0);
    });
    return () => { cancelled = true; };
  }, [demoMode, retryKey, selectedTeamId]);

  const submitQuotaRequest = async (tier: '소형' | '중형' | '대형', reason: string) => {
    if (!demoMode || !selectedTeamId) return false;
    const { createDemoTeamQuotaRequest } = await import('../../entities/team/demo');
    if (!createDemoTeamQuotaRequest(selectedTeamId, tier, reason)) return false;
    setQuotaRequestSent(true);
    setShowQuotaRequest(false);
    return true;
  };

  const dismissDecision = (teamIdToDismiss: string) => {
    setDismissedDecision(teamIdToDismiss);
    void import('../../entities/team/demo').then(({ dismissDemoTeamDecisionNotice }) => dismissDemoTeamDecisionNotice(teamIdToDismiss));
  };

  useEffect(() => {
    if (!(demoMode && selectedTeamId)) {
      setDemoTeamVms([]);
      setDemoVmQuota(null);
      return;
    }
    let cancelled = false;
    void import('../../entities/vm').then(({ getDemoVmQuota, getDemoVmState, listDemoTeamVms }) => {
      if (cancelled) return;
      const state = getDemoVmState();
      const quota = getDemoVmQuota(state, selectedTeamId);
      setDemoTeamVms(listDemoTeamVms(state, selectedTeamId));
      setDemoVmQuota({ vm: {
        vcpu: { used: quota.cpu, limit: quota.cpuLimit },
        ram_gb: { used: quota.memory, limit: quota.memoryLimit },
        ssd_gb: { used: quota.disk, limit: quota.diskLimit },
      } });
    });
    return () => { cancelled = true; };
  }, [demoMode, retryKey, selectedTeamId]);

  const hasPendingVmRequests = demoTeamVms.some(vm => vm.status === 'queued' && vm.requestedAtMs !== undefined);
  useEffect(() => {
    if (!demoMode || !selectedTeamId || !hasPendingVmRequests) return;
    const timer = window.setInterval(async () => {
      const { getDemoVmState, listDemoTeamVms } = await import('../../entities/vm');
      setDemoTeamVms(listDemoTeamVms(getDemoVmState(), selectedTeamId));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [demoMode, hasPendingVmRequests, selectedTeamId]);

  useEffect(() => {
    setSelectedTeamId(teamId ?? null);
  }, [teamId]);

  useEffect(() => {
    if (demoMode) {
      let cancelled = false;
      setTeams(current => ({ ...current, loading: true, error: false }));
      void import('../../entities/team/demo').then(({ listDemoTeams }) => {
        if (cancelled) return;
        const value = listDemoTeams();
        setTeams({ value, loading: false, error: false });
        if (!teamId && value.length > 0) setSelectedTeamId(current => current ?? value[0].id);
      });
      return () => { cancelled = true; };
    }
    const controller = new AbortController();
    setTeams(current => ({ ...current, loading: true, error: false }));
    void listMyTeams(controller.signal).then(value => {
      if (controller.signal.aborted) return;
      setTeams({ value, loading: false, error: false });
      if (!teamId && !selectedTeamId && value.length > 0) setSelectedTeamId(value[0].id);
    }).catch(() => {
      if (!controller.signal.aborted) setTeams({ value: null, loading: false, error: true });
    });
    return () => controller.abort();
  }, [demoMode, retryKey, teamId]);

  useEffect(() => {
    if (!selectedTeamId) {
      setDetail({ value: null, loading: false, error: false });
      return;
    }
    if (demoMode) {
      const controller = new AbortController();
      setDetail(current => ({ ...current, loading: true, error: false }));
      // 목데이터에서도 Figma 25-03/32-05 로딩과 25-04/32-06 오류(?demoError=team)를 볼 수 있게 한다.
      void Promise.all([import('../../entities/team/demo'), simulateDemoRequest('team', controller.signal)]).then(([{ getDemoTeam }]) => {
        if (controller.signal.aborted) return;
        const value = getDemoTeam(selectedTeamId);
        setDetail(value ? { value, loading: false, error: false } : { value: null, loading: false, error: true });
      }, () => {
        if (!controller.signal.aborted) setDetail({ value: null, loading: false, error: true });
      });
      return () => controller.abort();
    }
    const controller = new AbortController();
    setDetail(current => ({ ...current, loading: true, error: false }));
    void getTeam(selectedTeamId, controller.signal).then(value => {
      if (!controller.signal.aborted) setDetail({ value, loading: false, error: false });
    }).catch(() => {
      if (!controller.signal.aborted) setDetail({ value: null, loading: false, error: true });
    });
    return () => controller.abort();
  }, [demoMode, selectedTeamId, retryKey]);

  useEffect(() => {
    const team = detail.value;
    if (!selectedTeamId || team?.id !== selectedTeamId || team.status !== 'pending' || !team.permissions.invite_member) {
      setPendingInvitations({ value: [], loading: false, error: false });
      return;
    }

    if (demoMode) {
      let cancelled = false;
      setPendingInvitations(current => ({ ...current, loading: true, error: false }));
      void import('../../entities/team/demo').then(({ listDemoTeamInvitations }) => {
        if (!cancelled) setPendingInvitations({ value: listDemoTeamInvitations(selectedTeamId), loading: false, error: false });
      });
      return () => { cancelled = true; };
    }
    const controller = new AbortController();
    setPendingInvitations(current => ({ ...current, loading: true, error: false }));
    void listTeamInvitations(selectedTeamId, controller.signal).then(value => {
      if (!controller.signal.aborted) setPendingInvitations({ value, loading: false, error: false });
    }).catch(() => {
      if (!controller.signal.aborted) setPendingInvitations({ value: null, loading: false, error: true });
    });
    return () => controller.abort();
  }, [demoMode, detail.value, retryKey, selectedTeamId]);

  const selectedSummary = useMemo(
    () => teams.value?.find(team => team.id === selectedTeamId),
    [selectedTeamId, teams.value],
  );
  const currentTeam = detail.value;
  const invitedMembers = currentTeam?.status === 'pending' ? pendingInvitations.value ?? [] : [];
  const scopeLabel = currentTeam
    ? `${currentTeam.name} · ${currentTeam.my_role ? roleLabel[currentTeam.my_role] : '관리자'}`
    : selectedSummary ? `${selectedSummary.name} · ${roleLabel[selectedSummary.my_role]}` : '내 Resources';
  const scopeOptions = useMemo(() => [
    {
      id: 'personal',
      label: '내 Resources',
      selected: !selectedTeamId,
      onSelect: () => navigate('/'),
    },
    ...(teams.value ?? []).map(team => ({
      id: team.id,
      label: `${team.name} · ${currentTeam && currentTeam.id === team.id && currentTeam.my_role === null ? '관리자' : roleLabel[team.my_role]}`,
      selected: team.id === selectedTeamId,
      onSelect: () => navigate(`/teams/${encodeURIComponent(team.id)}`),
    })),
  ], [currentTeam, navigate, selectedTeamId, teams.value]);

  const navigateFromShell = (item: Exclude<StudentNavigationKey, 'none'>) => {
    if (item === 'home' || item === 'team') navigate(selectedTeamId ? `/teams/${encodeURIComponent(selectedTeamId)}` : '/teams');
    else if (item === 'database') navigate(selectedTeamId ? `/databases?owner=${encodeURIComponent(selectedTeamId)}` : '/databases');
    else if (item === 'apps') navigate(selectedTeamId ? `/teams/${encodeURIComponent(selectedTeamId)}/apps` : '/apps');

    return ['home', 'team', 'database', 'apps'].includes(item);
  };

  const retry = useCallback(() => setRetryKey(value => value + 1), []);

  const empty = !teamId && !teams.loading && !teams.error && teams.value?.length === 0;
  const loading = teams.loading || (!selectedTeamId && !empty && !teams.error) || detail.loading;
  const role = currentTeam
    ? currentTeam.my_role ? roleLabel[currentTeam.my_role] : '관리자'
    : selectedSummary ? roleLabel[selectedSummary.my_role] : '';
  const quota = (demoMode ? demoVmQuota?.vm : undefined) ?? currentTeam?.quota?.vm;
  const vcpu = quotaState(quota?.vcpu);
  const statusMessage = currentTeam ? getStatusMessage(currentTeam) : null;
  const canCreateTeamVm = Boolean(currentTeam?.status === 'approved' && (currentTeam.my_role === 'leader' || currentTeam.my_role === 'devops'));

  let content;
  if (empty) {
    content = (
      <Page>
        <TeamsEmptyState navigate={navigate} />
      </Page>
    );
  } else if (teams.error && !teamId) {
    content = <Page><Breadcrumb>팀 Resources</Breadcrumb><ErrorCard onRetry={retry} /></Page>;
  } else if (loading) {
    content = (
      <Page>
        <Breadcrumb>{scopeLabel} / 팀 Resources</Breadcrumb>
        <Heading>
          <TitleBlock><PageTitle>{selectedSummary?.name ?? '팀'}</PageTitle><Lead>팀 Resources · 팀원 정보를 불러오는 중입니다</Lead></TitleBlock>
        </Heading>
        <TeamHomeSkeleton />
      </Page>
    );
  } else if (detail.error || !currentTeam) {
    content = (
      <Page>
        <Breadcrumb>{scopeLabel} / 팀 Resources</Breadcrumb>
        <Heading><TitleBlock><PageTitle>{selectedSummary?.name ?? '팀'}</PageTitle><Lead>팀 정보를 확인할 수 없습니다.</Lead></TitleBlock></Heading>
        <ErrorCard onRetry={retry} />
        <Button variant="secondary" onClick={() => navigate('/teams')}>팀 목록</Button>
      </Page>
    );
  } else {
    const teamSettingsPath = `/teams/${encodeURIComponent(currentTeam.id)}/settings`;
    const warningText = vcpu.unavailable
      ? undefined
      : quota!.vcpu.used >= quota!.vcpu.limit
        ? `팀 vCPU ${quota!.vcpu.used}/${quota!.vcpu.limit} 사용 중 · 팀 설정에서 할당량 늘리기를 요청하세요.`
        : undefined;
    const createQuotaReason = !quota?.vcpu || !quota.ram_gb || !quota.ssd_gb
      ? '팀 할당량 정보를 확인할 수 없습니다.'
      : quota.vcpu.used >= quota.vcpu.limit
        ? '팀 vCPU를 모두 사용 중입니다. 팀 설정에서 할당량 늘리기를 요청하세요.'
        : quota.ram_gb.used + 1 > quota.ram_gb.limit
          ? '팀 RAM 할당량이 부족합니다. 팀 설정에서 할당량 늘리기를 요청하세요.'
          : quota.ssd_gb.used + 10 > quota.ssd_gb.limit
            ? '팀 SSD 할당량이 부족합니다. 팀 설정에서 할당량 늘리기를 요청하세요.'
            : undefined;
    const teamVmCreateDisabled = !canCreateTeamVm || Boolean(createQuotaReason);
    // Figma 25-01/25-02: 관리자 결정 뒤 팀장이 처음 팀 홈을 열면 결과 안내를 한 번 띄운다.
    const pendingDecision = demoMode && currentTeam.my_role === 'leader' && dismissedDecision !== currentTeam.id
      ? (currentTeam as DemoTeamDetail).demoDecisionNotice
      : undefined;
    const decision = pendingDecision === currentTeam.status ? pendingDecision : undefined;
    const leader = currentTeam.members.find(member => member.role === 'leader');
    const requestedAt = formatKoreanDate(leader?.joined_at, true);
    content = currentTeam.status === 'pending' ? (
      <Page>
        <Breadcrumb>{currentTeam.name} / 팀 정보</Breadcrumb>
        <Heading>
          <TitleBlock>
            <PageTitle>{currentTeam.name}</PageTitle>
            <Lead>승인 대기 중 · 내 역할 {role || '확인 중'}</Lead>
          </TitleBlock>
          <Actions>
            <Button variant="secondary" icon={<Octicon name="gear" size={16} />} onClick={() => navigate(teamSettingsPath)}>팀 설정</Button>
            {currentTeam.permissions.invite_member && <Button variant="primary" icon={<Octicon name="plus" size={16} />} onClick={() => navigate(teamSettingsPath)}>팀원 초대</Button>}
          </Actions>
        </Heading>
        <Banner
          tone="warning"
          icon={<Octicon name="clock" size={20} />}
          title="관리자 승인을 기다리고 있습니다"
          description={`${requestedAt ? `${requestedAt}에 신청했습니다. ` : ''}승인되면 팀 할당량이 정해지고 VM·Database·Serverless·Apps를 만들 수 있습니다. 팀원 초대와 팀장 넘기기는 지금도 할 수 있습니다.`}
        />
        <TeamPendingStats currentTeam={currentTeam} invitedMembers={invitedMembers} />
        <TeamPendingMembersSection currentTeam={currentTeam} invitedMembers={invitedMembers} invitationsError={pendingInvitations.error} onRetry={retry} />
        <PendingVmCard>
          <Octicon name="server" size={20} />
          <PendingVmCopy><strong>팀 VM 만들기</strong><span>승인 대기 중인 팀은 VM을 만들 수 없습니다. 승인 알림을 받으면 이 화면에서 바로 만들 수 있습니다.</span></PendingVmCopy>
          <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled>팀 VM 만들기</Button>
        </PendingVmCard>
      </Page>
    ) : (
      <Page>
        <Breadcrumb>{currentTeam.name} / 팀 Resources</Breadcrumb>
        <Heading>
          <TitleBlock>
            <PageTitle>{currentTeam.name}</PageTitle>
            <Lead>팀 Resources · 내 역할 {role || '확인 중'} · 팀원 <MemberCount>{currentTeam.members.length + invitedMembers.length}명</MemberCount></Lead>
            {warningText && <TeamWarning>{warningText}</TeamWarning>}
          </TitleBlock>
          <Actions>
            <Button variant="secondary" icon={<Octicon name="gear" size={16} />} onClick={() => navigate(teamSettingsPath)}>팀 설정</Button>
            {canCreateTeamVm && <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled={teamVmCreateDisabled} title={createQuotaReason} onClick={() => navigate(`/teams/${encodeURIComponent(currentTeam.id)}/vms/new`)}>팀 VM 만들기</Button>}
          </Actions>
        </Heading>

        {statusMessage && <Banner title={statusMessage.title} description={statusMessage.description} tone={statusMessage.tone} icon={<Octicon name="alert" size={20} />} />}

        <TeamQuotaSection currentTeam={currentTeam} quota={quota} demoMode={demoMode} quotaRequestSent={quotaRequestSent} onOpenQuotaRequest={() => setShowQuotaRequest(true)} navigate={navigate} />

        <TeamVmSection teamId={currentTeam.id} demoMode={demoMode} demoTeamVms={demoTeamVms} navigate={navigate} />

        <TeamServicesSection teamId={currentTeam.id} teamName={currentTeam.name} />

        <TeamMembersSection currentTeam={currentTeam} invitedMembers={invitedMembers} invitationsError={pendingInvitations.error} onRetry={retry} />
        <TeamHomeDialogs
          currentTeam={currentTeam}
          demoMode={demoMode}
          showQuotaRequest={showQuotaRequest}
          onDismissQuotaRequest={() => setShowQuotaRequest(false)}
          onSubmitQuotaRequest={submitQuotaRequest}
          decision={decision}
          onDismissDecision={dismissDecision}
          navigate={navigate}
        />
      </Page>
    );
  }

  return (
    <StudentShell
      activeItem={currentTeam?.status === 'pending' ? 'team' : 'home'}
      scopeLabel={scopeLabel}
      scopeOptions={scopeOptions}
      userName={user?.name ?? '사용자'}
      onNavigate={navigateFromShell}
      onCreateTeam={() => navigate('/teams/new')}
      onOpenStatus={() => navigate('/status')}
      onSelectScope={() => undefined}
      onSearch={() => undefined}
      onOpenNotifications={() => undefined}
    >
      {content}
    </StudentShell>
  );
}
