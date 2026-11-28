import type { Dispatch, SetStateAction } from 'react';
import { Button } from '../../shared/ui/controls';
import type { useResponsiveNavigation } from '../../shared/ui/controls/useResponsiveNavigation';
import { icon } from './infrastructureModel';
import { ConsoleLabel, Header, HeaderActions, HeaderContent, HeaderStart, Identity, MenuGlyph, MenuToggle, SearchAction, UnreadCount } from './infrastructureStyles';

type AdminHeaderProps = {
  navigation: ReturnType<typeof useResponsiveNavigation>;
  notificationsOpen: boolean;
  setNotificationsOpen: Dispatch<SetStateAction<boolean>>;
  unreadCount: number;
};

export function AdminHeader({ navigation, notificationsOpen, setNotificationsOpen, unreadCount }: AdminHeaderProps) {
  return (
    <Header>
      <HeaderContent>
        <MenuToggle
          ref={navigation.triggerRef}
          type="button"
          aria-label={navigation.open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={navigation.open}
          aria-controls="admin-navigation"
          onClick={navigation.toggle}
        ><MenuGlyph aria-hidden="true"><i /><i /><i /></MenuGlyph></MenuToggle>
        <HeaderStart>
          <ConsoleLabel>관리자 콘솔</ConsoleLabel>
          <SearchAction variant="secondary" icon={icon('search')} disabled>이름 또는 GRN으로 검색</SearchAction>
        </HeaderStart>
        <HeaderActions>
          <Button id="admin-notifications-trigger" variant="ghost" icon={icon('bell')} aria-expanded={notificationsOpen} aria-controls="notification-panel" onClick={() => setNotificationsOpen(value => !value)}><span>알림{unreadCount > 0 && <> <UnreadCount>{unreadCount}</UnreadCount></>}</span></Button>
          <Identity>{icon('person')}관리자</Identity>
        </HeaderActions>
      </HeaderContent>
    </Header>
  );
}
