import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteApp, extendApp, getApp, updateApp } from './manageApp';

const grn = 'grn:gsmsv:app:demo-student:portfolio';
const path = '/api/v2/apps/grn%3Agsmsv%3Aapp%3Ademo-student%3Aportfolio';
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ grn }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => { vi.unstubAllGlobals(); });

describe('app management requests', () => {
  it('uses the same encoded app identifier for details and extension', async () => {
    await expect(getApp(grn)).resolves.toEqual({ grn });
    await extendApp(grn);
    expect(fetchMock.mock.calls.map(([url, init]) => [url, init?.method ?? 'GET'])).toEqual([
      [path, 'GET'],
      [path + '/extend', 'POST'],
    ]);
  });

  it('sends a rename as JSON and a deletion confirmation as an encoded header', async () => {
    const name = '새 앱 1';
    await updateApp(grn, name);
    await deleteApp(grn, name);
    const [[updatePath, update], [deletePath, deletion]] = fetchMock.mock.calls;
    expect(updatePath).toBe(path);
    expect(update).toMatchObject({ method: 'PATCH', body: JSON.stringify({ name }) });
    expect(deletePath).toBe(path);
    expect(deletion?.method).toBe('DELETE');
    expect(new Headers(deletion?.headers).get('X-Confirm-Name')).toBe(encodeURIComponent(name));
  });
});
