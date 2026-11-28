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

const defaultTimeoutMs = 15_000;

/** 브라우저가 호출하는 API origin. 비어 있으면 같은 origin(`/api`를 Vite·Vercel이 프록시)이다. */
export function getApiOrigin(): string {
  return import.meta.env.VITE_API_ORIGIN?.replace(/\/+$/, '') ?? '';
}

export function getApiUrl(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    throw new TypeError('API paths must be relative to the configured API origin');
  }
  return `${getApiOrigin()}${path}`;
}

// 인증 API 자체는 갱신 대상에서 뺀다(로그인·갱신·로그아웃 실패가 다시 갱신을 부르지 않게).
const refreshExemptPrefix = '/api/v2/auth/';
let refreshInFlight: Promise<boolean> | null = null;

const refreshLockName = 'gsmsv-auth-refresh';

function postRefresh(): Promise<boolean> {
  return fetch(getApiUrl('/api/v2/auth/refresh'), { method: 'POST', credentials: 'include' })
    .then(response => response.status === 204)
    .catch(() => false);
}

/**
 * 리프레시 쿠키로 액세스 토큰을 갱신한다. 동시에 여러 요청이 401을 받아도 한 번만 호출한다.
 * 서버는 리프레시 토큰을 한 번 쓰면 바꾸고, 이미 쓴 토큰이 오면 401과 함께 쿠키를 지운다.
 * 그래서 여러 탭이 같은 토큰으로 동시에 갱신하지 않도록 Web Locks로 탭 사이에서도 차례로 보낸다.
 * 앞 탭이 갱신을 마치면 쿠키 저장소에 새 토큰이 있으므로 다음 탭은 새 토큰으로 갱신한다.
 */
function refreshSession(): Promise<boolean> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  refreshInFlight ??= (locks ? locks.request(refreshLockName, postRefresh) : postRefresh())
    .catch(() => false)
    .finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

/** 호출자 signal과 타임아웃 중 먼저 끝나는 쪽으로 요청을 끊는 signal을 만든다. */
function withTimeout(signal: AbortSignal | null | undefined, timeoutMs: number) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  const forward = () => controller.abort(signal?.reason);
  if (signal?.aborted) forward();
  else signal?.addEventListener('abort', forward, { once: true });
  return {
    signal: controller.signal,
    timedOut: () => timedOut,
    // 호출자 취소는 응답 본문을 읽는 동안에도 전달되도록 리스너를 남겨 둔다(once라 한 번만 실행).
    dispose: () => clearTimeout(timer),
  };
}

async function toApiError(response: Response): Promise<ApiRequestError> {
  const payload = await response.json().catch(() => null) as ApiErrorPayload | null;
  return new ApiRequestError(response.status, payload?.code ?? 'UNKNOWN_ERROR', payload?.request_id, payload ?? undefined);
}

/** 401이면 토큰을 한 번 갱신하고 같은 요청을 다시 보낸다. 실패 응답은 `ApiRequestError`로 던진다. */
async function request(path: string, { timeoutMs = defaultTimeoutMs, ...init }: ApiRequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const url = getApiUrl(path);
  // 시도마다 타임아웃을 새로 건다. 갱신 뒤 재시도가 첫 요청이 쓰고 남은 시간에 묶이지 않게 한다.
  const attempt = async () => {
    const deadline = withTimeout(init.signal, timeoutMs);
    try {
      return await fetch(url, { ...init, credentials: 'include', headers, signal: deadline.signal });
    } catch (error) {
      if (init.signal?.aborted) throw error;
      throw new ApiRequestError(null, deadline.timedOut() ? 'TIMEOUT' : 'NETWORK_ERROR');
    } finally {
      deadline.dispose();
    }
  };

  let response = await attempt();
  if (response.status === 401 && !path.startsWith(refreshExemptPrefix) && await refreshSession()) {
    response = await attempt();
  }

  if (!response.ok) throw await toApiError(response);
  return response;
}

export async function requestNoContent(path: string, init: ApiRequestInit = {}): Promise<void> {
  const response = await request(path, init);
  if (response.status !== 204) {
    throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
  }
}

/**
 * JSON 응답을 받는다. `parse`를 넘기면 응답 모양을 확인하고, 맞지 않으면 `INVALID_RESPONSE`로 던진다.
 * `parse` 없이 부르면 서버 계약을 믿고 캐스트만 한다.
 */
export async function requestJson<T>(path: string, init: ApiRequestInit = {}, parse?: (value: unknown) => T): Promise<T> {
  const response = await request(path, init);
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
  }
  if (!parse) return body as T;
  try {
    return parse(body);
  } catch {
    throw new ApiRequestError(response.status, 'INVALID_RESPONSE');
  }
}

export async function requestBlob(path: string, init: ApiRequestInit = {}): Promise<Blob> {
  const response = await request(path, { timeoutMs: 60_000, ...init });
  return response.blob();
}
