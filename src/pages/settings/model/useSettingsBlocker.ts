import { useCallback, useEffect } from 'react';
import { useBlocker } from 'react-router';

interface SettingsGuard {
  unsaved: boolean;
  logoutPending?: boolean;
  allowLogin?: boolean;
}

export function useSettingsBlocker({ unsaved, logoutPending = false, allowLogin = false }: SettingsGuard) {
  const blocker = useBlocker(useCallback(({ currentLocation, historyAction, nextLocation }) => {
    const toLogin = nextLocation.pathname === '/login';
    if (toLogin && (allowLogin || (logoutPending && historyAction === 'REPLACE'))) return false;
    return logoutPending || (unsaved && currentLocation.pathname !== nextLocation.pathname);
  }, [unsaved, logoutPending, allowLogin]));

  useEffect(() => {
    if (!unsaved && !logoutPending) return;
    const preventUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', preventUnload);
    return () => window.removeEventListener('beforeunload', preventUnload);
  }, [unsaved, logoutPending]);

  return blocker;
}
