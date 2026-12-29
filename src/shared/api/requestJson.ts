import { isDemoMode } from '../demo';
import { endpoints } from './endpoints.generated';

/** 서버 오류 본문 `{code, message, request_id, details?}`. `details`는 값이 없으면 빠진다. */
export interface ApiErrorPayload {
  code?: string;
  message?: string;
  request_id?: string;
  details?: Record<string, unknown>;
}

/** `NETWORK_ERROR`·`TIMEOUT`·`INVALID_RESPONSE`는 서버 응답이 없거나 쓸 수 없을 때 클라이언트가 붙이는 코드다. */
export class ApiRequestError extends Error {
  readonly serverMessage?: string;
  readonly details?: Record<string, unknown>;

  constructor(
    readonly status: number | null,
    readonly code: string,
    readonly requestId?: string,
    payload?: Pick<ApiErrorPayload, 'message' | 'details'>,
  ) {
    super(code);
    this.name = 'ApiRequestError';
    this.serverMessage = payload?.message;
    this.details = payload?.details;
  }
}

export interface ApiRequestInit extends RequestInit {
  /** 응답이 오지 않으면 `TIMEOUT`으로 끊는다. 기본 15초. */
  timeoutMs?: number;
}

const sessionEvents = new EventTarget();

export function onSessionExpired(listener: () => void) {
  sessionEvents.addEventListener('expired', listener);
  return () => sessionEvents.removeEventListener('expired', listener);
}

const defaultTimeoutMs = 15_000;

/** 브라우저가 호출하는 API origin. 비어 있으면 같은 origin(`/api`를 별도 프록시 필요)이다. */
function getApiOrigin(): string {
  return import.meta.env.VITE_API_ORIGIN?.replace(/\/+$/, '') ?? '';
}

export function getApiUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    throw new TypeError('API paths must be relative to the configured API origin');
  }
  return `${getApiOrigin()}${path}`;
}

// 쿠키 회전이 겹치지 않게 탭 간에는 직렬화하고 같은 탭에서는 한 요청을 공유한다.
let refreshInFlight: Promise<boolean> | null = null;

async function refreshWithLock(): Promise<boolean> {
  // 갱신을 기다리는 화면이 여러 개일 수 있어 개별 요청과 독립된 제한 시간을 둔다.
  const controller = new AbortController();
  const { signal } = controller;
  const timer = setTimeout(() => controller.abort(), defaultTimeoutMs);
  const refresh = async () => {
    const response = await fetch(getApiUrl(endpoints.refreshTokens.path), {
      method: 'POST', credentials: 'include', signal,
    });
    if (response.status === 204) return true;
    if (response.status === 401) return false;
    if (!response.ok) throw await toApiError(response);
    throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
  };

  try {
    const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
    return await (locks ? locks.request('gsmsv-auth-refresh', { signal }, refresh) : refresh());
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    throw new ApiRequestError(null, signal.aborted ? 'TIMEOUT' : 'NETWORK_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

function waitForRefresh(signal: AbortSignal): Promise<boolean> {
  signal.throwIfAborted();
  refreshInFlight ??= refreshWithLock().finally(() => { refreshInFlight = null; });
  const refresh = refreshInFlight;
  return new Promise<boolean>((resolve, reject) => {
    const cancel = () => reject(signal.reason);
    signal.addEventListener('abort', cancel, { once: true });
    void refresh.then(resolve, reject).finally(() => signal.removeEventListener('abort', cancel));
  });
}

async function toApiError(response: Response): Promise<ApiRequestError> {
  const payload = await response.json().catch(() => null) as ApiErrorPayload | null;
  return new ApiRequestError(response.status, payload?.code ?? 'UNKNOWN_ERROR', payload?.request_id, payload ?? undefined);
}

/** 본문을 읽거나 갱신을 기다리는 동안에도 호출자가 취소할 수 있다. 재시도에는 시간을 새로 준다. */
async function request<T>(
  path: string,
  { timeoutMs = defaultTimeoutMs, ...init }: ApiRequestInit,
  read: (response: Response) => Promise<T>,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (isDemoMode()) throw new ApiRequestError(null, 'DEMO_MODE');
  if (typeof init.body === 'string' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const url = getApiUrl(path);

  const attempt = async (canRefresh: boolean): Promise<T> => {
    const controller = new AbortController();
    const { signal } = controller;
    const cancel = () => controller.abort(init.signal?.reason);
    init.signal?.throwIfAborted();
    init.signal?.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...init, credentials: 'include', headers, signal });
      if (response.ok) return await read(response);
      const error = await toApiError(response);
      if (response.status === 401 && path.startsWith('/api/v2/') && !path.startsWith('/api/v2/auth/')) {
        if (canRefresh && await waitForRefresh(signal)) return attempt(false);
        signal.throwIfAborted();
        sessionEvents.dispatchEvent(new Event('expired'));
      }
      throw error;
    } catch (error) {
      if (init.signal?.aborted) throw init.signal.reason;
      if (signal.aborted) throw new ApiRequestError(null, 'TIMEOUT');
      if (error instanceof ApiRequestError) throw error;
      throw new ApiRequestError(null, 'NETWORK_ERROR');
    } finally {
      clearTimeout(timer);
      init.signal?.removeEventListener('abort', cancel);
    }
  };

  return attempt(true);
}

export function requestNoContent(path: string, init: ApiRequestInit = {}): Promise<void> {
  return request(path, init, async response => {
    if (response.status !== 204) throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
  });
}

/** `parse`를 넘기면 JSON의 모양까지 검사하고, 실패하면 `INVALID_RESPONSE`로 알린다. */
export function requestJson<T>(path: string, init: ApiRequestInit = {}, parse?: (value: unknown) => T): Promise<T> {
  return request(path, init, async response => {
    try {
      const body: unknown = await response.json();
      return parse ? parse(body) : body as T;
    } catch {
      throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
    }
  });
}

export function requestBlob(path: string, init: ApiRequestInit = {}): Promise<Blob> {
  return request(path, { ...init, timeoutMs: init.timeoutMs ?? 60_000 }, response => response.blob());
}

export function requestText(path: string, init: ApiRequestInit = {}): Promise<string> {
  return request(path, init, response => response.text());
}
