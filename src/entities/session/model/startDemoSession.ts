import { DEMO_USER, persistDemoMode } from '../../../shared/demo';
import { saveSessionUser, type SessionUserRole } from './sessionUser';

export function startDemoSession(role: SessionUserRole): boolean {
  if (!persistDemoMode()) return false;
  return saveSessionUser({
    id: role === 'admin' ? 'demo-admin' : DEMO_USER.id,
    name: role === 'admin' ? '관리자' : DEMO_USER.name,
    role,
  });
}
