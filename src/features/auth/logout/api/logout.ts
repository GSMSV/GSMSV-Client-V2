import { ApiRequestError, requestNoContent } from '../../../../shared/api';

/**
 * 서버 세션을 끝낸다. 401은 이미 세션이 끝난 상태(토큰 만료 등)이므로 성공으로 본다.
 * 인증 API는 토큰 갱신 대상이 아니라서, 이걸 실패로 두면 만료된 사용자가 로그아웃하지 못하고 갇힌다.
 */
export async function logout(): Promise<void> {
  try {
    await requestNoContent('/api/v2/auth/logout', { method: 'POST' });
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) return;
    throw error;
  }
}
