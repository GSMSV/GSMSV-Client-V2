import { afterEach, describe, expect, it, vi } from 'vitest';
import { getTeamUsage, type TeamUsage } from './getTeamUsage';

const amount = { used: 0, limit: 0 };
const usage: TeamUsage = {
  team_id: 'team-test',
  vm: { vcpu: amount, ram_gb: amount, ssd_gb: amount },
  db: { count: amount, dedicated: amount, storage_gb: { used: 2.75, limit: 2 }, write_locked: true },
  app: { count: amount, memory_mb: amount, always_on: amount },
  updated_at: null,
};

afterEach(() => { vi.unstubAllGlobals(); });

describe('getTeamUsage', () => {
  it('requests the current team and accepts fractional storage, zero limits and an absent measurement', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json(usage));
    vi.stubGlobal('fetch', fetchMock);
    await expect(getTeamUsage(usage.team_id)).resolves.toEqual(usage);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v2/teams/team-test/usage');
    expect(fetchMock.mock.calls[0][1]?.method).toBe('GET');
  });

  it.each([
    { team_id: 'team-other' },
    { vm: null },
    { app: { ...usage.app, count: { used: 1.5, limit: 4 } } },
    { db: { ...usage.db, storage_gb: { used: -1, limit: 2 } } },
    { db: { ...usage.db, write_locked: 'false' } },
    { updated_at: 'invalid' },
  ])('rejects mismatched or invalid usage %j', async patch => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json({ ...usage, ...patch })));
    await expect(getTeamUsage(usage.team_id)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
