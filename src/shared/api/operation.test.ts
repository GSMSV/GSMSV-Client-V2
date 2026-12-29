import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { collectPages } from './collectPages';
import { callApi, getOperationUrl } from './operation';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockReset());
  vi.stubEnv('VITE_API_ORIGIN', '');
  vi.stubEnv('VITE_DATA_MODE', 'api');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('OpenAPI client', () => {
  it('escapes each path parameter, keeps cursor characters and ignores omitted filters', async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ items: [], next_cursor: null }));
    await callApi('listTeamApps', { path: { team_id: 'team a/b' }, query: { limit: 10, cursor: '+/=' } });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v2/teams/team%20a%2Fb/apps?limit=10&cursor=%2B%2F%3D');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'GET', credentials: 'include', cache: 'no-store' });
  });

  it('uses the configured origin for login and operation events', () => {
    vi.stubEnv('VITE_API_ORIGIN', 'https://api.example/');
    expect(getOperationUrl('startDatagsmLogin', { query: { redirect: '/apps?a=2' } }))
      .toBe('https://api.example/api/v2/auth/datagsm/authorize?redirect=%2Fapps%3Fa%3D2');
    expect(getOperationUrl('streamOperationEvents', { path: { operation_id: 'op:1' } }))
      .toBe('https://api.example/api/v2/operations/op%3A1/events');
  });

  it('does not let dot segments change an endpoint', () => {
    expect(() => callApi('getDatabase', { path: { database_grn: '..' } })).toThrow(TypeError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends multipart uploads without overriding the browser boundary', async () => {
    const body = new FormData();
    body.append('file', new Blob(['test']), 'app.zip');
    fetchMock.mockResolvedValueOnce(Response.json({}, { status: 202 }));
    await callApi('createArchiveDeployment', { path: { app_grn: 'a', service_id: 's', env_id: 'e' }, body });
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.body).toBe(body);
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false);
  });

  it('selects plain text, binary and empty response readers from the contract', async () => {
    fetchMock.mockResolvedValueOnce(new Response('build ok'))
      .mockResolvedValueOnce(new Response('data'))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    await expect(callApi('getAppDeploymentBuildLogs', { path: { app_grn: 'app', deployment_id: 'deploy' } }))
      .resolves.toBe('build ok');
    const blob = await callApi('downloadDatabaseBackup', { path: { database_grn: 'db', backup_id: 'backup' } });
    expect(await blob.text()).toBe('data');
    await expect(callApi('deleteDomain', { path: { vm_grn: 'vm', domain_id: 'd' } })).resolves.toBeUndefined();
  });

  it('blocks outbound API requests in a demo browser', async () => {
    vi.stubGlobal('window', {});
    vi.stubEnv('VITE_DATA_MODE', 'demo');
    await expect(callApi('logout', {})).rejects.toMatchObject({ code: 'DEMO_MODE' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('collectPages', () => {
  it('stops on repeated opaque cursors', async () => {
    const load = vi.fn<() => Promise<{ items: number[]; next_cursor?: string }>>(async () => ({ items: [1], next_cursor: 'more' }));
    await expect(collectPages(load)).rejects.toThrow('repeated cursor');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('rejects malformed pages and invalid limits', async () => {
    const load = vi.fn<() => Promise<{ items: number[]; next_cursor?: string }>>(async () => ({ items: [] }));
    await expect(collectPages(load, 0)).rejects.toThrow(RangeError);
    expect(load).not.toHaveBeenCalled();
    await expect(collectPages(async () => JSON.parse('{}'))).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
