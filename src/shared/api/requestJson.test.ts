import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiRequestError, requestBlob, requestJson, requestNoContent } from './requestJson';

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

let handler: Handler;
const fetchMock = vi.fn<typeof fetch>((input: RequestInfo | URL, init?: RequestInit) => Promise.resolve(handler(String(input), init ?? {})));

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('navigator', {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const calls = (path: string) => fetchMock.mock.calls.filter(([url]) => String(url).endsWith(path)).length;

describe('requestJson', () => {
  it('returns the parsed body and sends cookies', async () => {
    handler = () => json(200, { id: 1 });
    await expect(requestJson('/api/v2/things')).resolves.toEqual({ id: 1 });
    expect(fetchMock.mock.calls[0][1]?.credentials).toBe('include');
  });

  it('sets a JSON content type only when there is a body', async () => {
    handler = () => json(200, {});
    await requestJson('/api/v2/things', { method: 'POST', body: '{}' });
    await requestJson('/api/v2/things');
    const headers = fetchMock.mock.calls.map(([, init]) => new Headers(init?.headers).get('Content-Type'));
    expect(headers).toEqual(['application/json', null]);
  });

  it('keeps the server error code, message and details', async () => {
    handler = () => json(409, { code: 'NAME_TAKEN', message: '이미 있습니다', request_id: 'r1', details: { field: 'name' } });
    const error = await requestJson('/api/v2/things').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ status: 409, code: 'NAME_TAKEN', requestId: 'r1', serverMessage: '이미 있습니다', details: { field: 'name' } });
  });

  it('maps a non-JSON error body to UNKNOWN_ERROR', async () => {
    handler = () => new Response('<html>', { status: 502 });
    await expect(requestJson('/api/v2/things')).rejects.toMatchObject({ status: 502, code: 'UNKNOWN_ERROR' });
  });

  it('maps a broken success body to INVALID_RESPONSE', async () => {
    handler = () => new Response('not json', { status: 200 });
    await expect(requestJson('/api/v2/things')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('rejects bodies the parser does not accept', async () => {
    handler = () => json(200, { id: 'x' });
    const parse = (value: unknown) => {
      if (typeof (value as { id?: unknown }).id !== 'number') throw new TypeError('bad');
      return value as { id: number };
    };
    await expect(requestJson('/api/v2/things', {}, parse)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });

  it('maps fetch failures to NETWORK_ERROR', async () => {
    handler = () => { throw new TypeError('Failed to fetch'); };
    await expect(requestJson('/api/v2/things')).rejects.toMatchObject({ status: null, code: 'NETWORK_ERROR' });
  });

  it('rethrows the abort when the caller cancels', async () => {
    const controller = new AbortController();
    controller.abort();
    handler = (_url, init) => {
      if (init.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      return json(200, {});
    };
    await expect(requestJson('/api/v2/things', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('times out with TIMEOUT', async () => {
    vi.useFakeTimers();
    handler = (_url, init) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    });
    const pending = requestJson('/api/v2/slow', { timeoutMs: 1000 }).catch((caught: unknown) => caught);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pending).resolves.toMatchObject({ code: 'TIMEOUT' });
  });

  it('refreshes once on 401 and retries the request', async () => {
    let authorized = false;
    handler = url => {
      if (url.endsWith('/api/v2/auth/refresh')) { authorized = true; return new Response(null, { status: 204 }); }
      return authorized ? json(200, { ok: true }) : json(401, { code: 'UNAUTHORIZED' });
    };
    await expect(requestJson('/api/v2/things')).resolves.toEqual({ ok: true });
    expect(calls('/api/v2/auth/refresh')).toBe(1);
    expect(calls('/api/v2/things')).toBe(2);
  });

  it('shares one refresh between concurrent 401s', async () => {
    let authorized = false;
    let releaseRefresh: () => void = () => {};
    handler = url => {
      if (url.endsWith('/api/v2/auth/refresh')) {
        return new Promise(resolve => { releaseRefresh = () => { authorized = true; resolve(new Response(null, { status: 204 })); }; });
      }
      return authorized ? json(200, { ok: true }) : json(401, { code: 'UNAUTHORIZED' });
    };
    const results = Promise.all([requestJson('/api/v2/a'), requestJson('/api/v2/b'), requestJson('/api/v2/c')]);
    await vi.waitFor(() => expect(calls('/api/v2/auth/refresh')).toBe(1));
    releaseRefresh();
    await expect(results).resolves.toHaveLength(3);
    expect(calls('/api/v2/auth/refresh')).toBe(1);
  });

  it('gives the retry after a refresh its own timeout', async () => {
    vi.useFakeTimers();
    let authorized = false;
    const slow = (response: () => Response) => new Promise<Response>(resolve => setTimeout(() => resolve(response()), 900));
    handler = url => {
      if (url.endsWith('/api/v2/auth/refresh')) { authorized = true; return new Response(null, { status: 204 }); }
      return slow(() => authorized ? json(200, { ok: true }) : json(401, { code: 'UNAUTHORIZED' }));
    };
    const pending = requestJson('/api/v2/things', { timeoutMs: 1000 });
    await vi.advanceTimersByTimeAsync(2000);
    await expect(pending).resolves.toEqual({ ok: true });
  });

  it('returns the original 401 when the refresh fails', async () => {
    handler = url => url.endsWith('/api/v2/auth/refresh') ? json(401, {}) : json(401, { code: 'UNAUTHORIZED' });
    await expect(requestJson('/api/v2/things')).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
    expect(calls('/api/v2/things')).toBe(1);
  });

  it('stops waiting for a shared refresh without cancelling the other request', async () => {
    let finish!: () => void;
    let refreshed = false;
    handler = url => {
      if (url.endsWith('/auth/refresh')) {
        return new Promise(resolve => {
          finish = () => { refreshed = true; resolve(new Response(null, { status: 204 })); };
        });
      }
      return refreshed ? json(200, { ok: true }) : json(401, {});
    };
    const controller = new AbortController();
    const first = requestJson('/api/v2/a', { signal: controller.signal });
    const second = requestJson('/api/v2/b');
    await vi.waitFor(() => expect(calls('/auth/refresh')).toBe(1));
    controller.abort();
    await expect(first).rejects.toMatchObject({ name: 'AbortError' });
    finish();
    await expect(second).resolves.toEqual({ ok: true });
    expect(calls('/api/v2/a')).toBe(1);
    expect(calls('/api/v2/b')).toBe(2);
    expect(calls('/auth/refresh')).toBe(1);
  });

  it('returns the second 401 without another refresh', async () => {
    handler = url => url.endsWith('/auth/refresh') ? new Response(null, { status: 204 }) : json(401, { code: 'EXPIRED' });
    await expect(requestJson('/api/v2/a')).rejects.toMatchObject({ status: 401, code: 'EXPIRED' });
    expect(calls('/auth/refresh')).toBe(1);
    expect(calls('/api/v2/a')).toBe(2);
  });

  it('times out while reading the body and releases the caller signal', async () => {
    vi.useFakeTimers();
    const caller = new AbortController();
    const remove = vi.spyOn(caller.signal, 'removeEventListener');
    handler = (_url, { signal }) => new Response(new ReadableStream({
      start(controller) {
        signal?.addEventListener('abort', () => controller.error(signal.reason));
      },
    }));
    const pending = requestJson('/api/v2/slow', { signal: caller.signal, timeoutMs: 50 }).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(50);
    await expect(pending).resolves.toMatchObject({ code: 'TIMEOUT' });
    expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not turn an abort during JSON decoding into an invalid response', async () => {
    const caller = new AbortController();
    handler = (_url, { signal }) => new Response(new ReadableStream({
      start(controller) {
        signal?.addEventListener('abort', () => controller.error(signal.reason));
      },
    }));
    const pending = requestJson('/api/v2/data', { signal: caller.signal });
    await Promise.resolve();
    caller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('does not refresh for auth endpoints', async () => {
    handler = () => json(401, { code: 'UNAUTHORIZED' });
    await expect(requestNoContent('/api/v2/auth/logout', { method: 'POST' })).rejects.toMatchObject({ status: 401 });
    expect(calls('/api/v2/auth/refresh')).toBe(0);
  });

  it('rejects absolute and protocol-relative paths', async () => {
    await expect(requestJson('https://evil.example/x')).rejects.toBeInstanceOf(TypeError);
    await expect(requestJson('//evil.example/x')).rejects.toBeInstanceOf(TypeError);
  });
});

describe('requestNoContent', () => {
  it('requires a 204', async () => {
    handler = () => json(200, {});
    await expect(requestNoContent('/api/v2/things', { method: 'DELETE' })).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});

describe('requestBlob', () => {
  it('returns the body as a blob and maps errors', async () => {
    handler = () => new Response('file', { status: 200 });
    await expect((await requestBlob('/api/v2/file')).text()).resolves.toBe('file');
    handler = () => json(404, { code: 'NOT_FOUND' });
    await expect(requestBlob('/api/v2/file')).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });
});
