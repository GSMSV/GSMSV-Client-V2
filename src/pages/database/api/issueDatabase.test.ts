import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDatabaseIssuer } from './issueDatabase';

const request = { name: 'test-db', engine: 'mysql', team: null } as const;
const fetchMock = vi.fn<typeof fetch>();
const keys = () => fetchMock.mock.calls.map(([, init]) => new Headers(init?.headers).get('Idempotency-Key'));

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ operation: { id: 'op-test' } }, { status: 202 }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => { vi.unstubAllGlobals(); });

describe('database issuance', () => {
  it('reuses the key across uncertain results until the server confirms acceptance', async () => {
    const issue = createDatabaseIssuer();
    fetchMock.mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(new Response('invalid', { status: 202 }));
    for (let i = 0; i < 3; i++) {
      expect(await issue(request)).toEqual({ kind: 'error', reason: 'failure' });
    }
    expect(await issue(request)).toEqual({ kind: 'accepted', operationId: 'op-test' });
    const [first] = keys();
    expect(first).toBeTruthy();
    expect(keys()).toEqual([first, first, first, first]);
    await issue(request);
    expect(keys()[4]).not.toEqual(first);
  });

  it('separates keys by name, engine, owner and form', async () => {
    fetchMock.mockImplementation(async () => Response.json({}, { status: 503 }));
    const issue = createDatabaseIssuer();
    await issue(request);
    const renamed = { ...request, name: 'another' };
    await issue(renamed);
    const changed = { ...renamed, engine: 'postgresql' } as const;
    await issue(changed);
    const teamRequest = { ...changed, teamId: 'team-test' };
    await issue(teamRequest);
    await createDatabaseIssuer()(teamRequest);
    expect(new Set(keys()).size).toBe(5);
    expect(fetchMock.mock.calls[3][0]).toBe('/api/v2/teams/team-test/databases');
  });

  it.each([
    ['QUOTA_EXCEEDED', undefined, 'count'],
    ['QUOTA_EXCEEDED', 'team-test', 'teamLimit'],
    ['TEAM_NOT_APPROVED', 'team-test', 'notApproved'],
    ['ACCESS_DENIED', 'team-test', 'permission'],
    ['WRITE_LOCKED_OWNER', undefined, 'storage'],
  ])('maps %s for %s and releases the key after rejection', async (code, teamId, reason) => {
    const issue = createDatabaseIssuer();
    fetchMock.mockResolvedValueOnce(Response.json({ code }, { status: 403 }));
    expect(await issue({ ...request, teamId })).toEqual({ kind: 'error', reason });
    await issue({ ...request, teamId });
    expect(keys()[1]).not.toEqual(keys()[0]);
  });
});
