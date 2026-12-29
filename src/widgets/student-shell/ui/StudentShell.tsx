import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import styled from 'styled-components';
import { StudentSidebar } from './StudentSidebar';
import { studentPaths, type StudentNavigationKey, type StudentPaths } from '../model/navigation';
import { StudentTopbar } from './StudentTopbar';
import { getDemoProfile } from '../../../entities/profile';
import { isDemoMode } from '../../../shared/demo';
import { mobileNavigationMedia, useResponsiveNavigation } from '../../../shared/ui/controls';
import { UnsavedChangesDialog } from '../../../shared/ui/feedback';

const Layout = styled.div`
  display: flex;
  width: 100%;
  min-width: 0;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.canvas};
`;

const MainColumn = styled.div`
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
`;

const PageContent = styled.main`
  min-width: 0;
  flex: 1;
`;

const NavigationOverlay = styled.button`
  display: none;

  @media ${mobileNavigationMedia} {
    position: fixed;
    z-index: ${({ theme }) => theme.zIndex.navigationOverlay};
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: rgb(0 0 0 / 55%);
  }
`;

export interface StudentShellProps {
  children: ReactNode;
  activeItem: StudentNavigationKey;
  scopeLabel: string;
  teamScopeId?: string;
  userName: string;
  profilePhotoUrl?: string | null;
  notificationCount?: number;
  scopeOptions?: Array<{ id: string; label: string; selected: boolean; onSelect: () => void }>;
  scopeDisabled?: boolean;
  scopeDisabledReason?: string;
  pathOverrides?: Partial<StudentPaths>;
  onCreateTeam?: () => void;
  onOpenStatus?: () => void;
  hasUnsavedInput?: boolean;
  onLogoutRequest?: () => void;
  disabledNavigationItems?: readonly StudentNavigationKey[];
}

export function StudentShell({
  children,
  activeItem,
  scopeLabel,
  teamScopeId,
  userName,
  profilePhotoUrl,
  notificationCount,
  scopeOptions,
  scopeDisabled,
  scopeDisabledReason,
  onCreateTeam,
  pathOverrides,
  onOpenStatus,
  hasUnsavedInput = false,
  onLogoutRequest,
  disabledNavigationItems,
}: StudentShellProps) {
  const navigate = useNavigate();
  const [logoutPending, setLogoutPending] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);
  const navigation = useResponsiveNavigation();
  const demoMode = isDemoMode();
  const selectedTeamId = teamScopeId ?? scopeOptions?.find(option => option.selected && option.id !== 'personal')?.id;
  const unavailableItems: StudentNavigationKey[] = [
    ...(!demoMode ? ['vm-create' as const, 'support' as const] : []),
    ...(disabledNavigationItems ?? []),
  ];

  const requestNavigation = (action: () => void) => {
    if (logoutPending) return;
    if (hasUnsavedInput) {
      setPendingNavigation(() => action);
      return;
    }
    action();
  };

  const fromSidebar = (action: () => void) => requestNavigation(() => {
    navigation.close();
    action();
  });

  const createTeam = onCreateTeam ?? (() => void navigate('/teams/new'));
  const openStatus = onOpenStatus ?? (() => void navigate('/status'));

  const handleNavigate = (item: Exclude<StudentNavigationKey, 'none'>) => {
    const path = pathOverrides?.[item] ?? studentPaths(selectedTeamId, demoMode)[item];
    if (path) fromSidebar(() => void navigate(path));
  };

  return (
    <Layout>
      <StudentSidebar
        sidebarRef={navigation.sidebarRef}
        open={navigation.open}
        onKeyDown={navigation.onKeyDown}
        activeItem={activeItem}
        onNavigate={handleNavigate}
        onCreateTeam={() => fromSidebar(createTeam)}
        onOpenStatus={() => fromSidebar(openStatus)}
        disabledItems={unavailableItems}
        disabledReasons={{
          'vm-create': 'VM 생성은 현재 운영 환경에서 제공되지 않습니다. 로컬 데모 모드에서 확인할 수 있습니다.',
          support: '문의 화면은 현재 운영 환경에서 제공되지 않습니다. 로컬 데모 모드에서 확인할 수 있습니다.',
        }}
      />
      <MainColumn inert={navigation.open}>
        <StudentTopbar
          navigationOpen={navigation.open}
          navigationTriggerRef={navigation.triggerRef}
          onToggleNavigation={navigation.toggle}
          scopeLabel={scopeLabel}
          teamScopeId={selectedTeamId}
          userName={userName}
          profilePhotoUrl={profilePhotoUrl ?? (demoMode ? getDemoProfile()?.photoDataUrl : undefined)}
          notificationCount={notificationCount}
          scopeOptions={scopeOptions}
          scopeDisabled={scopeDisabled}
          scopeDisabledReason={scopeDisabledReason}
          onRequestNavigation={requestNavigation}
          onLogoutPendingChange={setLogoutPending}
          onLogoutRequest={onLogoutRequest}
        />
        <PageContent>{children}</PageContent>
      </MainColumn>
      {navigation.open && <NavigationOverlay type="button" tabIndex={-1} aria-label="메뉴 닫기" onClick={navigation.close} />}
      {pendingNavigation && (
        <UnsavedChangesDialog
          onLeave={() => {
            const action = pendingNavigation;
            setPendingNavigation(null);
            action();
          }}
          onStay={() => setPendingNavigation(null)}
        />
      )}
    </Layout>
  );
}
