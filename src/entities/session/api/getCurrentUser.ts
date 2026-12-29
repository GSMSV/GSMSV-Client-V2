import { requestJson } from '../../../shared/api';
import { isSessionUser, type SessionUser } from '../model/sessionUser';

// Server-V2 UserController.me / MeResponse. 아직 user.yaml에 없는 필드는 사용 전에 검사한다.
function parseCurrentUser(value: unknown): SessionUser {
  if (!isSessionUser(value) || !value.id || !value.name) throw new TypeError('Invalid current user');
  const { id, name, role } = value;
  return { id, name, role };
}

export function getCurrentUser(signal: AbortSignal) {
  return requestJson('/api/v2/users/me', { signal, cache: 'no-store' }, parseCurrentUser);
}
