export type SessionUserRole = 'user' | 'admin';

export interface SessionUser {
  id: string;
  name: string;
  role: SessionUserRole;
}

// API 모드에서는 새 문서마다 쿠키로 서버에 확인한다. 데모 탭의 역할과 계정은 읽지 않는다.
let currentUser: SessionUser | null = null;
const sessionUserKey = 'gsmsv.session.user';

export function isSessionUser(value: unknown): value is SessionUser {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string'
    && typeof candidate.name === 'string'
    && (candidate.role === 'user' || candidate.role === 'admin');
}

export function getSessionUser(): SessionUser | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (import.meta.env.VITE_DATA_MODE === 'api') return currentUser;

  try {
    const stored = window.sessionStorage.getItem(sessionUserKey);
    if (!stored) {
      return null;
    }

    const parsed: unknown = JSON.parse(stored);
    if (isSessionUser(parsed)) {
      return parsed;
    }

    window.sessionStorage.removeItem(sessionUserKey);
  } catch {
    return null;
  }

  return null;
}

export function saveSessionUser(user: SessionUser): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  if (import.meta.env.VITE_DATA_MODE === 'api') {
    currentUser = user;
    return true;
  }

  try {
    window.sessionStorage.setItem(sessionUserKey, JSON.stringify(user));
    return true;
  } catch {
    // Session storage may be unavailable; the HttpOnly auth cookies remain authoritative.
    return false;
  }
}

export function clearSessionUser() {
  if (typeof window === 'undefined') {
    return;
  }

  if (import.meta.env.VITE_DATA_MODE === 'api') {
    currentUser = null;
    return;
  }

  try {
    window.sessionStorage.removeItem(sessionUserKey);
  } catch {
    // Clearing display metadata must not interfere with server-side logout.
  }
}
