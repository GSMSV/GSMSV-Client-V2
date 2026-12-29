import { useLoadable } from '../../../shared/lib';
import { VisuallyHidden } from '../../../shared/ui/a11y';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { teamRoleName, type TeamMember } from '../../../entities/team';
import { getSessionUser } from '../../../entities/session';
import { isCurrentUserMember } from '../model/teamsHomeModel';
import { Button, TextField } from '../../../shared/ui/controls';
import { Banner, ErrorCard, LoadingCard, MessageDialog, DialogCopy } from '../../../shared/ui/feedback';
import { Octicon } from '../../../shared/ui/icons';
import { StudentShell } from '../../../widgets/student-shell';
import { loadTeamSettings } from '../api/teamSettings';
import { useTeamInvitations } from '../model/useTeamInvitations';
import { TeamQuotaRequestDialog } from '../../../features/team/request-quota';
import { isDemoFixtureMode, isDemoMode } from '../../../shared/demo';
import { getDemoDisbandResources } from '../../../features/settings/demo-account';
import {
  Page,
  Breadcrumb,
  Heading,
  Subtitle,
  RoleName,
  Panel,
  Muted,
  MemberTable,
  TableHeader,
  MemberRow,
  MemberIdentity,
  Avatar,
  AvatarFallback,
  MemberLabel,
  RoleText,
  JoinedDate,
  RowActions,
  TwoColumns,
  InviteHeader,
  InviteForm,
  Hint,
  InvitationList,
  InvitationRow,
  InvitationCopy,
  InvitationEmail,
  InvitationMeta,
  InviteRowActions,
  QuotaRows,
  QuotaRow,
  QuotaLabel,
  Meter,
  MeterFill,
  QuotaFooter,
  RoleCards,
  RoleCard,
  RoleIcon,
  RoleCopy,
  RoleLabel,
  RoleDescription,
  DangerPanel,
  DangerIcon,
  DangerCopy,
  DangerTitle,
  DangerActions,
  InlineError,
} from './teamSettingsStyles';
import { PageTitle, SectionTitle, TitleGroup } from '../../../shared/ui/typography';

const TransferDemoTeamLeader = lazy(() => import('../../../features/settings/demo-account').then(module => ({ default: module.TransferDemoTeamLeader })));
const DemoTeamDisbandRequest = lazy(() => import('../../../features/settings/demo-account').then(module => ({ default: module.DemoTeamDisbandRequest })));
const LeaveDemoTeam = lazy(() => import('../../../features/settings/demo-account').then(module => ({ default: module.LeaveDemoTeam })));
const DemoTeamMemberAction = lazy(() => import('../../../features/settings/demo-account').then(module => ({ default: module.DemoTeamMemberAction })));

function formatDate(value: string | null | undefined, display: 'short' | 'full' = 'short') {
  if (typeof value !== 'string') return '날짜 확인 불가';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '날짜 확인 불가';
  if (display === 'full') {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
    }).formatToParts(date).filter(part => part.type !== 'literal').map(part => part.value).join('.');
  }
  return new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric' }).format(date);
}

function quotaTier(vcpuLimit: number | undefined) {
  if (vcpuLimit === 4) return '소형';
  if (vcpuLimit === 8) return '중형';
  if (vcpuLimit === 16) return '대형';
  return 'VM';
}

function getQuotaLabel(value: { used: number; limit: number } | undefined) {
  if (!value || !Number.isFinite(value.used) || !Number.isFinite(value.limit)) return '할당량 정보 없음';
  return `${value.used} / ${value.limit}`;
}

function quotaPercent(value: { used: number; limit: number } | undefined) {
  return value && value.limit > 0 ? Math.min(100, Math.max(0, value.used / value.limit * 100)) : 0;
}

export interface TeamSettingsPageProps { teamId?: string; }

export default function TeamSettingsPage({ teamId: routeTeamId }: TeamSettingsPageProps) {
  const navigate = useNavigate();
  const selectedTeamId = routeTeamId;
  const userName = getSessionUser()?.name ?? '사용자';
  const load = useCallback(async (signal: AbortSignal) =>
    selectedTeamId ? loadTeamSettings(selectedTeamId, signal) : null, [selectedTeamId]);
  const [{ value, loading, error }, refresh] = useLoadable(load);
  const team = value?.team;
  const invitations = value?.invitations ?? [];
  const inviteLoadError = value?.inviteLoadError;
  const findStudent = value?.findStudent;
  const {
    email, setEmail, formError, setFormError, inviteError, busyAction, handleInvite,
    inviteDialog, setInviteDialog, inviteDialogError, changeDialogEmail, confirmDemoInvite,
    confirmCancel, setConfirmCancel, handleCancel, handleResend,
  } = useTeamInvitations(selectedTeamId, findStudent, refresh);
  const [successor, setSuccessor] = useState<TeamMember | null>(null);
  const [showDisband, setShowDisband] = useState(false);
  const [showQuotaRequest, setShowQuotaRequest] = useState(false);
  const [submittedQuota, setQuotaRequestSent] = useState(false);
  const quotaRequestSent = submittedQuota || value?.quotaRequestSent;
  const [showLeave, setShowLeave] = useState(false);
  const [memberAction, setMemberAction] = useState<{ member: TeamMember; action: 'grant' | 'revoke' | 'remove' } | null>(null);
  const demoMode = isDemoMode();
  const scopeLabel = team ? `${team.name} · ${team.my_role ? teamRoleName[team.my_role] : '관리자'}` : '팀 설정';
  const scopeOptions = useMemo(() => [
    { id: 'personal', label: '내 Resources', selected: false, onSelect: () => navigate('/') },
    ...(value?.teams ?? []).map(item => ({
      id: item.id,
      label: `${item.name} · ${teamRoleName[item.my_role]}`,
      selected: item.id === selectedTeamId,
      onSelect: () => navigate(`/teams/${encodeURIComponent(item.id)}/settings`),
    })),
  ], [navigate, selectedTeamId, value?.teams]);

  const canInvite = Boolean(team?.permissions.invite_member && team.status !== 'rejected');

  const submitQuotaRequest = async (tier: '소형' | '중형' | '대형', reason: string) => {
    if (!demoMode || !selectedTeamId) return false;
    const { createDemoTeamQuotaRequest } = await import('../../../entities/team');
    const request = createDemoTeamQuotaRequest(selectedTeamId, tier, reason);
    if (!request) return false;
    setQuotaRequestSent(true);
    setShowQuotaRequest(false);
    return true;
  };

  let content;
  if (loading) {
    content = <Page><Breadcrumb>{scopeLabel} / 팀 설정</Breadcrumb><Heading><TitleGroup><PageTitle>팀 설정</PageTitle><Subtitle>팀 설정을 불러오는 중입니다.</Subtitle></TitleGroup></Heading><LoadingCard height={260} /><LoadingCard height={210} /><LoadingCard height={180} /></Page>;
  } else if (error || !team || !selectedTeamId) {
    content = <Page><Breadcrumb>팀 / 설정</Breadcrumb><Heading><TitleGroup><PageTitle>팀 설정</PageTitle><Subtitle>팀 정보를 불러오지 못했습니다.</Subtitle></TitleGroup></Heading><ErrorCard onRetry={refresh} /><Button variant="secondary" onClick={() => navigate('/teams')}>팀 목록</Button></Page>;
  } else {
    const quota = team.quota?.vm;
    const transferCandidate = team.members.find(member => member.role === 'devops') ?? team.members.find(member => member.role !== 'leader');
    const inviteAllowed = canInvite;
    const inlineMatch = demoMode && email.trim() ? findStudent?.(email) : undefined;
    const permissionMessage = team.status === 'rejected'
      ? '거절된 팀은 초대할 수 없습니다.'
      : team.permissions.invite_member ? '팀장만 초대를 보낼 수 있습니다.' : '현재 계정에는 초대 권한이 없습니다.';

    content = (
      <Page>
        <Breadcrumb>{team.name} / 팀 설정</Breadcrumb>
        <Heading>
          <TitleGroup><PageTitle>팀 설정</PageTitle><Subtitle>{team.name} · 내 역할 <RoleName>{team.my_role ? teamRoleName[team.my_role] : '관리자'}</RoleName></Subtitle></TitleGroup>
        </Heading>

        {team.status === 'pending' && <Banner title="팀 승인 대기 중" description="승인 전에는 팀 자원을 만들 수 없습니다. 초대 관리와 팀 설정을 계속 이용할 수 있습니다." tone="warning" icon={<Octicon name="clock" size={20} />} />}
        {team.status === 'rejected' && <Banner title="팀 승인이 거절되었습니다" description={team.rejection_reason ?? '거절 사유가 제공되지 않았습니다.'} tone="danger" icon={<Octicon name="alert" size={20} />} />}

        <Panel aria-labelledby="team-members-title">
          <SectionTitle id="team-members-title">팀원 · <RoleName>{team.members.length}명</RoleName></SectionTitle>
          <MemberTable>
            <TableHeader><span>이름</span><span>역할</span><span>합류일</span><span>관리</span></TableHeader>
            {team.members.map(member => (
              <MemberRow key={member.member_id}>
                <MemberIdentity>
                  {!demoMode && (member.profile_image_url ? <Avatar src={member.profile_image_url} alt="" /> : <AvatarFallback aria-hidden="true"><Octicon name="person" size={16} /></AvatarFallback>)}
                  <MemberLabel>{member.name}{isCurrentUserMember(member) ? ' (나)' : ''}</MemberLabel>
                </MemberIdentity>
                <RoleText $leader={member.role === 'leader'}>{teamRoleName[member.role]}</RoleText>
                <JoinedDate><span>합류일 · </span>{formatDate(member.joined_at, 'full')}</JoinedDate>
                <RowActions>
                  {/* Figma 33: 내 팀장 줄에 "팀장 넘기기", 다른 팀원 줄에 DevOps 부여·회수와 제외(휴지통) 아이콘. */}
                  {demoMode && team.my_role === 'leader' && member.role !== 'leader' && !value.disbandPending && <>
                    <Button variant="ghost" icon={<Octicon name={member.role === 'devops' ? 'x' : 'shield'} size={16} />} onClick={() => setMemberAction({ member, action: member.role === 'devops' ? 'revoke' : 'grant' })}>{member.role === 'devops' ? 'DevOps 회수' : 'DevOps 부여'}</Button>
                    <Button variant="ghost" aria-label={`${member.name} 팀에서 제외`} title="팀에서 제외" icon={<Octicon name="trashcan" size={16} />} onClick={() => setMemberAction({ member, action: 'remove' })} />
                  </>}
                  {member.role !== 'leader' && !demoMode && <Button variant="ghost" disabled title="팀원 역할 변경은 아직 연결되지 않았습니다.">역할 변경</Button>}
                  {member.role === 'leader' && (demoMode && team.my_role === 'leader' && !value.disbandPending && transferCandidate
                    ? <Button variant="ghost" icon={<Octicon name="arrow-right" size={16} />} onClick={() => setSuccessor(transferCandidate)}>팀장 넘기기</Button>
                    : <Muted>팀장</Muted>)}
                </RowActions>
              </MemberRow>
            ))}
          </MemberTable>
          {!demoMode && <Muted>이 화면에서는 아직 팀원의 역할을 바꾸거나 멤버를 제외할 수 없습니다.</Muted>}
        </Panel>

        <TwoColumns>
          <Panel aria-labelledby="invite-form-title">
            <InviteHeader><SectionTitle id="invite-form-title">팀원 초대</SectionTitle><Button type="submit" form="team-invite-form" variant="primary" icon={<Octicon name="plus" size={16} />} disabled={!inviteAllowed || busyAction === 'invite'}>{busyAction === 'invite' ? '보내는 중…' : '초대 보내기'}</Button></InviteHeader>
            <InviteForm id="team-invite-form" onSubmit={handleInvite}>
              {demoMode && <Hint>{isDemoFixtureMode() ? '초대할 학생의 학교 이메일을 정확히 입력하세요.\nGSM SV에 한 번 로그인한 학생만 초대할 수 있습니다.' : '초대할 팀원의 이메일을 입력하세요.'}</Hint>}
              <TextField label="학교 이메일" type="email" autoComplete="email" value={email} onChange={event => { setEmail(event.currentTarget.value); setFormError(''); }} placeholder="student@school.example" error={formError || undefined} disabled={!inviteAllowed || busyAction === 'invite'} />
              {demoMode ? <>
                {inlineMatch && <Hint>{isDemoFixtureMode() ? `${inlineMatch.name} · ${inlineMatch.classLabel}` : inlineMatch.email} — 일반 팀원으로 초대됩니다.</Hint>}
              </> : <Hint>초대할 학생의 학교 이메일 전체를 입력하세요. 가입 여부는 공개되지 않으며 학교 도메인은 서버가 확인합니다.</Hint>}
              {!inviteAllowed && <Hint>{permissionMessage}</Hint>}
              {inviteError && <InlineError role="alert">{inviteError}</InlineError>}
            </InviteForm>
          </Panel>

          <Panel aria-labelledby="pending-invites-title">
            <InviteHeader><SectionTitle id="pending-invites-title">대기 중인 초대 · <RoleName>{invitations.length}</RoleName></SectionTitle>{!demoMode && <Button variant="ghost" icon={<Octicon name="sync" size={16} />} onClick={refresh} disabled={loading || inviteLoadError}>새로고침</Button>}</InviteHeader>
            {!team.permissions.invite_member ? <Muted>초대 목록은 팀장 권한으로만 확인할 수 있습니다.</Muted> : inviteLoadError ? <ErrorCard onRetry={refresh} size="compact" /> : invitations.length === 0 ? <Muted>보낸 초대가 없습니다.</Muted> : (
              <InvitationList>
                {invitations.map(invitation => (
                  <InvitationRow key={invitation.id}>
                    <RoleIcon aria-hidden="true"><Octicon name="clock" size={20} /></RoleIcon>
                    <InvitationCopy><InvitationEmail>{demoMode ? findStudent?.(invitation.email)?.name ?? invitation.email : invitation.email}</InvitationEmail><InvitationMeta>{demoMode ? `${invitation.email} · ${formatDate(invitation.expires_at)} 만료 · 1번만 사용` : `${formatDate(invitation.expires_at)} 만료 · 보낸 날짜 ${formatDate(invitation.sent_at)}`}</InvitationMeta>
                    <InviteRowActions>
                      <Button variant="ghost" icon={<Octicon name="sync" size={16} />} disabled={!inviteAllowed || busyAction === invitation.id} onClick={() => void handleResend(invitation)}>다시 보내기</Button>
                      {confirmCancel?.id === invitation.id ? <><Button variant="danger" disabled={busyAction === invitation.id} onClick={() => void handleCancel()}>{busyAction === invitation.id ? '취소 중…' : '취소 확인'}</Button><Button variant="ghost" onClick={() => setConfirmCancel(null)} disabled={busyAction === invitation.id}>닫기</Button></> : <Button variant="ghost" icon={<Octicon name="x" size={16} />} disabled={!inviteAllowed || busyAction === invitation.id} onClick={() => setConfirmCancel(invitation)}>초대 취소</Button>}
                    </InviteRowActions></InvitationCopy>
                  </InvitationRow>
                ))}
              </InvitationList>
            )}
            {!demoMode && <Hint>다시 보내면 새 초대 링크와 7일 만료 기간이 적용되고, 이전 링크는 사용할 수 없습니다.</Hint>}
          </Panel>
        </TwoColumns>

        <Panel aria-labelledby="team-quota-title">
          <SectionTitle id="team-quota-title">팀 할당량 · {team.status === 'approved' ? quotaTier(quota?.vcpu.limit) : '승인 대기'}</SectionTitle>
          {!quota ? <Muted>팀이 승인되면 VM 할당량이 표시됩니다.</Muted> : <QuotaRows>
            {([['vCPU', quota.vcpu, ''], ['RAM', quota.ram_gb, ' GB'], ['SSD', quota.ssd_gb, ' GB']] as const).map(([label, usage, suffix]) => {
              const percent = quotaPercent(usage);
              // Figma 33: 한도를 모두 쓴 항목(4/4)만 경고색, 83%(50/60 GB)는 기본색이다.
              const warning = percent >= 100;
              return <QuotaRow key={label}><QuotaLabel><span>{label}</span><span>{getQuotaLabel(usage)}{suffix}</span></QuotaLabel><Meter><VisuallyHidden as="meter" aria-label={`${label} 할당량`} min={0} max={Math.max(usage.limit, 1)} value={usage.used} aria-valuetext={getQuotaLabel(usage)} /><MeterFill $percent={percent} $warning={warning} /></Meter></QuotaRow>;
            })}
          </QuotaRows>}
          <QuotaFooter>
            <Muted role={quotaRequestSent ? 'status' : undefined}>{demoMode ? (quotaRequestSent ? '할당량 요청을 보냈습니다. 관리자가 승인하면 팀원 전원에게 알립니다.' : '할당량 늘리기는 관리자가 승인합니다.') : '할당량 요청 API가 아직 공개 계약에 없습니다.'}</Muted>
            <Button variant="secondary" disabled={!demoMode || team.status !== 'approved' || (team.my_role !== 'leader' && team.my_role !== 'devops') || quotaRequestSent}
              title={!demoMode ? '팀 할당량 요청 API가 없습니다.' : undefined}
              onClick={() => setShowQuotaRequest(true)} icon={<Octicon name="graph" size={16} />}>
              {quotaRequestSent ? '요청 검토 중' : '할당량 늘리기 요청'}
            </Button>
          </QuotaFooter>
        </Panel>

        <Panel aria-labelledby="role-descriptions-title">
          <SectionTitle id="role-descriptions-title">역할별 권한</SectionTitle>
          <RoleCards>
            <RoleCard><RoleIcon><Octicon name="shield" size={16} /></RoleIcon><RoleCopy><RoleLabel>팀장</RoleLabel><RoleDescription>{demoMode ? '팀원 초대·제외, DevOps 부여, 팀장 넘기기, 해체 요청과 DevOps의 모든 권한' : '초대 관리 및 팀 구성의 책임자입니다. 역할 변경과 팀장 이전은 아직 연결되지 않았습니다.'}</RoleDescription></RoleCopy></RoleCard>
            <RoleCard><RoleIcon><Octicon name="terminal" size={16} /></RoleIcon><RoleCopy><RoleLabel>DevOps 엔지니어</RoleLabel><RoleDescription>{demoMode ? '팀 VM 생성·삭제, 전원 제어, 사양·Snapshot·포트·방화벽·HTTPS 설정' : '팀 VM과 인프라 설정 권한은 API가 확인된 기능에서만 적용됩니다.'}</RoleDescription></RoleCopy></RoleCard>
            <RoleCard><RoleIcon><Octicon name="person" size={16} /></RoleIcon><RoleCopy><RoleLabel>일반 팀원</RoleLabel><RoleDescription>{demoMode ? '팀 VM 조회, SSH 접속 정보 확인, 사용 기간 연장' : '팀 리소스 조회 권한은 서버에서 확인합니다.'}</RoleDescription></RoleCopy></RoleCard>
          </RoleCards>
        </Panel>

        <DangerPanel>
          <DangerIcon aria-hidden="true"><Octicon name="alert" size={20} /></DangerIcon>
          <DangerCopy><DangerTitle>위험 구역 · 팀 해체</DangerTitle><Muted>{demoMode
            ? `관리자가 승인하면 팀 VM ${getDemoDisbandResources(team.id).vms.length}개와 Database·함수·앱이 모두 삭제되고 복구할 수 없습니다. 팀장은 다른 팀원에게 팀장을 넘긴 뒤 탈퇴할 수 있습니다.`
            : '팀 탈퇴와 해체 요청은 아직 연결되지 않았습니다.'}</Muted></DangerCopy>
          <DangerActions><Button variant="ghost" icon={<Octicon name="sign-out" size={16} />} disabled={!demoMode || team.my_role === null || (team.my_role === 'leader' && team.members.length > 1)} title={team.my_role === 'leader' && team.members.length > 1 ? '팀장 권한을 넘긴 뒤 탈퇴할 수 있습니다.' : undefined} onClick={() => setShowLeave(true)}>팀 탈퇴</Button>{demoMode
            ? <Button variant="danger" icon={<Octicon name="trashcan" size={16} />} disabled={team.my_role !== 'leader'} onClick={() => setShowDisband(true)}>{value.disbandPending ? '요청 취소' : '해체 요청'}</Button>
            : <Button variant="danger" disabled title="팀 해체 요청은 아직 연결되지 않았습니다.">해체 요청</Button>}</DangerActions>
        </DangerPanel>
        {demoMode && successor && <Suspense fallback={null}>
          <TransferDemoTeamLeader teamId={team.id} successor={successor} onDismiss={() => setSuccessor(null)}
            onSave={() => { setSuccessor(null); refresh(); }} />
        </Suspense>}
        {demoMode && showDisband && <Suspense fallback={null}>
          <DemoTeamDisbandRequest team={team} onDismiss={() => setShowDisband(false)}
            onSave={() => { setShowDisband(false); refresh(); }} />
        </Suspense>}
        {demoMode && inviteDialog && (inviteDialog.account
          ? <MessageDialog title="팀원 초대" icon="people"
            description={`· ${isDemoFixtureMode() ? `${inviteDialog.account.name} · ${inviteDialog.account.classLabel}` : inviteDialog.account.email}\n· 일반 팀원으로 초대됩니다. 링크는 7일 동안 1번만 쓸 수 있습니다.`}
            onDismiss={() => setInviteDialog(null)} actions={<>
              <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={() => setInviteDialog(null)} disabled={busyAction === 'invite'}>취소</Button>
              <Button icon={<Octicon name="plus" size={16} />} onClick={() => void confirmDemoInvite()} disabled={busyAction === 'invite'}>{busyAction === 'invite' ? '보내는 중…' : '초대 보내기'}</Button>
            </>}>
            <TextField label="학교 이메일" type="email" value={inviteDialog.email} onChange={event => changeDialogEmail(event.currentTarget.value)} />
            {inviteDialogError && <DialogCopy role="alert">{inviteDialogError}</DialogCopy>}
          </MessageDialog>
          : <MessageDialog title="초대할 계정을 찾지 못했습니다" icon="search"
            description={'GSM SV에 한 번 로그인한 학생만 초대할 수 있습니다.\n먼저 로그인해 달라고 알려주세요.'}
            onDismiss={() => setInviteDialog(null)} actions={
              <Button variant="secondary" icon={<Octicon name="plus" size={16} />} disabled={inviteDialog.email.trim() === inviteDialog.lookedUpEmail}
                title={inviteDialog.email.trim() === inviteDialog.lookedUpEmail ? '이메일을 고친 뒤 다시 찾을 수 있습니다.' : undefined}
                onClick={() => void confirmDemoInvite()}>초대 보내기</Button>
            }>
            <TextField label="학교 이메일" type="email" value={inviteDialog.email} onChange={event => changeDialogEmail(event.currentTarget.value)} />
            <DialogCopy role="alert">{inviteDialogError || (inviteDialog.email.trim() === inviteDialog.lookedUpEmail ? '일치하는 계정이 없습니다.' : '')}</DialogCopy>
          </MessageDialog>)}
        {demoMode && showQuotaRequest && <TeamQuotaRequestDialog
          onDismiss={() => setShowQuotaRequest(false)} onSubmit={submitQuotaRequest} />}
        {demoMode && showLeave && <Suspense fallback={null}>
          <LeaveDemoTeam team={team} onDismiss={() => setShowLeave(false)}
            onLeave={() => { setShowLeave(false); navigate('/teams'); }}
            onRequestDisband={() => { setShowLeave(false); setShowDisband(true); }} />
        </Suspense>}
        {demoMode && memberAction && <Suspense fallback={null}>
          <DemoTeamMemberAction teamId={team.id} member={memberAction.member} action={memberAction.action}
            onDismiss={() => setMemberAction(null)} onSave={() => { setMemberAction(null); refresh(); }} />
        </Suspense>}
      </Page>
    );
  }

  return (
    <StudentShell
      activeItem="team"
      scopeLabel={scopeLabel}
      scopeOptions={scopeOptions}
      teamScopeId={selectedTeamId ?? undefined}
      pathOverrides={selectedTeamId ? undefined : { home: '/teams' }}
      userName={userName}
      hasUnsavedInput={Boolean(email)}
    >
      {content}
    </StudentShell>
  );
}
