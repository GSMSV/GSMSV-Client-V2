import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useSettingsBlocker } from '../model/useSettingsBlocker';
import styled from 'styled-components';
import { clearSessionUser, getSessionUser } from '../../../entities/session';
import { signOutDemoProfile } from '../../../entities/profile';
import { isDemoMode } from '../../../shared/demo';
import { type TeamRole } from '../../../entities/team';
import { NotificationSettingsPanel } from './NotificationSettingsPanel';
import { StudentShell, useScopeTeams } from '../../../widgets/student-shell';
import { UnsavedChangesDialog } from '../../../shared/ui/feedback';
import { logout } from '../../../features/auth/logout';
import { Caption, Description, PageTitle } from '../../../shared/ui/typography';

const Page = styled.div`
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 600px) {
    padding: 24px 16px;
  }
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const roleLabels: Record<TeamRole, string> = { leader: '팀장', devops: 'DevOps', member: '팀원' };

export default function NotificationSettingsPage() {
  const navigate = useNavigate();
  const user = getSessionUser();
  const teams = useScopeTeams();
  const [hasChanges, setHasChanges] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutConfirmationOpen, setLogoutConfirmationOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  const blocker = useSettingsBlocker({ unsaved: hasChanges, logoutPending });

  const scopeOptions = useMemo(() => [
    { id: 'personal', label: '내 Resources', selected: true, onSelect: () => navigate('/') },
    ...teams.map(team => ({
      id: team.id,
      label: `${team.name} · ${roleLabels[team.my_role]}`,
      selected: false,
      onSelect: () => navigate(`/teams/${encodeURIComponent(team.id)}`),
    })),
  ], [navigate, teams]);

  const performLogout = async () => {
    if (logoutPending) return;
    setLogoutPending(true);
    setLogoutError(false);
    try {
      if (isDemoMode()) {
        signOutDemoProfile();
      } else await logout();
      clearSessionUser();
      void navigate('/login', { replace: true });
    } catch {
      setLogoutError(true);
      setLogoutPending(false);
    }
  };

  const requestLogout = () => {
    if (logoutPending) return;
    if (hasChanges) setLogoutConfirmationOpen(true);
    else void performLogout();
  };

  return (
    <StudentShell
      activeItem="settings"
      pathOverrides={{ settings: '/settings/notifications' }}
      scopeLabel="내 Resources"
      scopeOptions={scopeOptions}
      userName={user?.name ?? '사용자'}
      onLogoutRequest={requestLogout}
    >
      <Page>
        <Caption>설정 / 알림 설정</Caption>
        <TitleBlock>
          <PageTitle>알림 설정</PageTitle>
          <Description>계약된 알림 그룹의 이메일 및 Discord 수신 여부를 관리합니다.</Description>
        </TitleBlock>
        <NotificationSettingsPanel showChannelBanner disabled={logoutPending} onUnsavedInputChange={setHasChanges} />
        {logoutError && <Description role="alert">로그아웃하지 못했습니다. 다시 시도해 주세요.</Description>}
        {blocker.state === 'blocked' && <UnsavedChangesDialog onLeave={blocker.proceed} onStay={blocker.reset} />}
        {logoutConfirmationOpen && <UnsavedChangesDialog onLeave={() => {
          setLogoutConfirmationOpen(false);
          void performLogout();
        }} onStay={() => setLogoutConfirmationOpen(false)} />}
      </Page>
    </StudentShell>
  );
}
