import { persistDemoMode } from '../../../shared/demo';
import { saveSessionUser, type SessionUserRole } from './sessionUser';

export function startDemoSession(role: SessionUserRole): boolean {
  if (!persistDemoMode()) return false;
  return saveSessionUser({
    id: role === 'admin' ? 'demo-admin' : 'demo-student',
    name: role === 'admin' ? '관리자' : '김지민',
    role,
  });
}
