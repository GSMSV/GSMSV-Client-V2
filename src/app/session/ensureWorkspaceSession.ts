import { getDemoProfile } from '../../entities/profile';
import { getSessionUser, startDemoSession } from '../../entities/session';
import { isDemoMode } from '../../shared/demo';

export function ensureWorkspaceSession(pathname: string): void {
  if (!isDemoMode() || getSessionUser()) return;
  if (pathname === '/login' || pathname === '/__demo/role-selection' || pathname.startsWith('/admin')) return;
  if (getDemoProfile()?.signedOut) return;
  startDemoSession('user');
}
