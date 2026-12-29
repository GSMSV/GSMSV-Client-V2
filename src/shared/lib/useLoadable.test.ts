import { describe, expect, it, vi } from 'vitest';
import { loadInto, type Loadable } from './useLoadable';

describe('loadInto', () => {
  it('keeps the prior value until the retry completes and resets an error on success', async () => {
    let state: Loadable<string> = { value: 'previous', error: false, loading: false };
    const snapshots: Loadable<string>[] = [];
    const setState = (update: Loadable<string> | ((state: Loadable<string>) => Loadable<string>)) => {
      state = typeof update === 'function' ? update(state) : update;
      snapshots.push(state);
    };
    const { signal } = new AbortController();
    await loadInto(signal, async () => { throw new Error('offline'); }, setState);
    await loadInto(signal, async () => 'latest', setState);
    expect(snapshots).toEqual([
      { value: 'previous', loading: true, error: false },
      { value: null, loading: false, error: true },
      { value: null, loading: true, error: false },
      { value: 'latest', loading: false, error: false },
    ]);
  });

  it('discards both late successes and late errors even when loaders ignore cancellation', async () => {
    const stale = new AbortController();
    const setState = vi.fn<() => void>();
    const success = loadInto(stale.signal, async () => 'stale', setState);
    const failure = loadInto(stale.signal, async () => { throw new Error('stale'); }, setState);
    stale.abort();
    setState.mockClear();
    await Promise.all([success, failure]);
    expect(setState).not.toHaveBeenCalled();
  });

  it('never starts work with an already cancelled signal', async () => {
    const load = vi.fn<() => Promise<string>>();
    const setState = vi.fn<() => void>();
    await loadInto(AbortSignal.abort(), load, setState);
    expect(load).not.toHaveBeenCalled();
    expect(setState).not.toHaveBeenCalled();
  });
});
