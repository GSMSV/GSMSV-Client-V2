import { redirect, useRevalidator, type LoaderFunctionArgs } from 'react-router';
import { clearSessionUser, getCurrentUser, saveSessionUser } from '../../entities/session';
import { ApiRequestError } from '../../shared/api';
import { Button } from '../../shared/ui/controls';

export function loginPath({ pathname, search }: Pick<URL, 'pathname' | 'search'>) {
  const query = new URLSearchParams({ returnTo: pathname + search });
  return `/login?${query}`;
}

export async function loadWorkspaceSession({ request }: LoaderFunctionArgs) {
  try {
    const user = await getCurrentUser(request.signal);
    request.signal.throwIfAborted();
    saveSessionUser(user);
    return null;
  } catch (error) {
    request.signal.throwIfAborted();
    clearSessionUser();
    if (error instanceof ApiRequestError && error.status === 401) return redirect(loginPath(new URL(request.url)));
    throw error;
  }
}

export function SessionError() {
  const { revalidate, state } = useRevalidator();
  return (
    <main>
      <p role="alert">로그인 정보를 확인하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.</p>
      <Button onClick={() => void revalidate()} disabled={state === 'loading'}>다시 시도</Button>
    </main>
  );
}
