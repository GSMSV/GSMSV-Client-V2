import { matchPath, type Location, type NavigateFunction } from 'react-router';
import type { OcticonName } from '../../shared/ui/icons';
import type { useResponsiveNavigation } from '../../shared/ui/controls/useResponsiveNavigation';
import { icon } from './infrastructureModel';
import { Brand, BrandText, Divider, Logo, Navigation, NavigationItem, Sidebar, SidebarFooter, WorkspaceLabel } from './infrastructureStyles';

type AdminSidebarProps = {
  demoMode: boolean;
  location: Location;
  navigate: NavigateFunction;
  navigation: ReturnType<typeof useResponsiveNavigation>;
};

export function AdminSidebar({ demoMode, location, navigate, navigation }: AdminSidebarProps) {
  const navItems: Array<{ label: string; icon: OcticonName }> = [
    { label: '인프라 현황', icon: 'pulse' },
    { label: '승인', icon: 'checklist' },
    { label: '전체 VM', icon: 'server' },
    { label: '문의 답변', icon: 'comment-discussion' },
    { label: '관리자 점검', icon: 'shield' },
  ];

  return (
    <Sidebar id="admin-navigation" ref={navigation.sidebarRef} $open={navigation.open} onKeyDown={navigation.onKeyDown} aria-label="관리자 메뉴">
      <Brand><Logo src="/assets/gsmsv-logo.svg" alt="" /><BrandText>GSM SV</BrandText></Brand>
      <WorkspaceLabel>관리자 워크스페이스</WorkspaceLabel>
      <Navigation aria-label="관리자 메뉴">
        {navItems.map((item, index) => {
          const href = index === 0 ? '/admin/infra'
            : index === 1 ? (demoMode ? '/admin/team-approvals' : undefined)
              : index === 2 ? '/admin/vms'
                : index === 3 ? (demoMode ? '/admin/inquiries' : undefined)
                  : index === 4 ? (demoMode ? '/admin/accounts' : undefined)
                    : undefined;
          const active = index === 2
            ? Boolean(matchPath('/admin/vms', location.pathname) || matchPath('/admin/vms/:vmId', location.pathname))
            : href ? Boolean(matchPath(href, location.pathname)) : false;
          return (
            <NavigationItem
              key={item.label}
              type="button"
              $active={active}
              disabled={!href}
              aria-current={active ? 'page' : undefined}
              title={!href ? '해당 화면은 아직 연결되지 않았습니다' : undefined}
              onClick={href ? () => { navigation.close(); void navigate(href); } : undefined}
            >{icon(item.icon)}{item.label}</NavigationItem>
          );
        })}
        <Divider aria-hidden="true" />
        {([['book', 'Docs', '/help'], ['comment-discussion', '문의', '/support/inquiries'], ['gear', '설정', '/settings']] as const).map(([iconName, label, href]) => (
          <NavigationItem key={label} type="button" disabled={!demoMode} onClick={demoMode ? () => { navigation.close(); void navigate(href); } : undefined}>{icon(iconName)}{label}</NavigationItem>
        ))}
      </Navigation>
      <SidebarFooter>
        <NavigationItem type="button" onClick={() => { navigation.close(); void navigate('/status'); }}>{icon('pulse')}서비스 상태</NavigationItem>
      </SidebarFooter>
    </Sidebar>
  );
}
