import { isSessionUser } from '../../../../entities/session';
import { ApiRequestError, requestJson } from '../../../../shared/api';

export interface LoginExchangeResponse {
  user: {
    id: string;
    name: string;
    role: 'user' | 'admin';
  };
  /** 서버가 빼먹으면 `/`로 본다. */
  redirect?: string;
}

function parseLoginExchange(value: unknown): LoginExchangeResponse {
  const body = value as Partial<LoginExchangeResponse> | null;
  if (!body || !isSessionUser(body.user)) throw new TypeError('Invalid token-exchange response');
  return { user: body.user, redirect: typeof body.redirect === 'string' ? body.redirect : undefined };
}

export type LoginExchangeFailureKind = 'expired' | 'failed';

export class LoginExchangeFailure extends Error {
  constructor(readonly kind: LoginExchangeFailureKind, readonly requestId?: string) {
    super(kind === 'expired' ? 'Login code expired' : 'Login code exchange failed');
    this.name = 'LoginExchangeFailure';
  }
}

export async function exchangeLoginCode(code: string): Promise<LoginExchangeResponse> {
  try {
    return await requestJson<LoginExchangeResponse>('/api/v2/auth/token-exchange', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    }, parseLoginExchange);
  } catch (error) {
    throw new LoginExchangeFailure(
      error instanceof ApiRequestError && error.status === 410 ? 'expired' : 'failed',
      error instanceof ApiRequestError ? error.requestId : undefined,
    );
  }
}
