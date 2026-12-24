import { afterEach, describe, expect, it } from 'vitest';
import { getDemoStorageGeneration, isDemoFixtureMode, isDemoMode, isDemoStateKey, readDemoState, resetDemoState, writeDemoState } from './demoMode';

class MemoryStorage {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
}

function visit(search: string, storage = new MemoryStorage()) {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { location: { search }, localStorage: storage },
  });
  return storage;
}

afterEach(() => { Reflect.deleteProperty(globalThis, 'window'); });

describe('demo workspace mode', () => {
  it('opens the interactive workspace on the ordinary site URL', () => {
    const storage = visit('');
    expect(isDemoMode()).toBe(true);
    expect(isDemoFixtureMode()).toBe(false);
    expect(writeDemoState('vms', ['new-vm'])).toBe(true);
    expect(readDemoState('vms', [] as string[])).toEqual(['new-vm']);
    expect(storage.getItem('gsmsv.demo.state.v3.vms')).not.toBeNull();
  });

  it('starts with a clean workspace while keeping Figma fixtures explicit', () => {
    const storage = visit('?demo=1');
    expect(isDemoMode()).toBe(true);
    expect(isDemoFixtureMode()).toBe(false);
    expect(readDemoState('vms', [] as string[])).toEqual([]);

    visit('?demo=fixture', storage);
    expect(isDemoFixtureMode()).toBe(true);
    expect(readDemoState('vms', ['figma-vm'])).toEqual(['figma-vm']);
  });

  it('persists user records separately from fixtures and clears them on reset', () => {
    const storage = visit('?demo=1');
    expect(writeDemoState('vms', ['user-vm'])).toBe(true);
    expect(readDemoState('vms', [] as string[])).toEqual(['user-vm']);

    visit('?demo=fixture', storage);
    expect(readDemoState('vms', ['figma-vm'])).toEqual(['figma-vm']);

    visit('?demo=1', storage);
    resetDemoState();
    expect(readDemoState('vms', [] as string[])).toEqual([]);
  });
});

describe('stored data from an older storage version', () => {
  it('is discarded once instead of being migrated', () => {
    const storage = new MemoryStorage();
    storage.setItem('gsmsv.demo.state.v2.vms', JSON.stringify({ version: 1, value: ['old-vm'] }));
    storage.setItem('gsmsv.demo.state.v1.vms', JSON.stringify({ version: 1, value: ['old-figma-vm'] }));
    storage.setItem('gsmsv.demo.serverless.revision', 'old');
    storage.setItem('gsmsv.demo.last-role.v1', 'student');
    visit('?demo=1', storage);

    expect(readDemoState('vms', [] as string[])).toEqual([]);
    expect(storage.getItem('gsmsv.demo.state.v2.vms')).toBeNull();
    expect(storage.getItem('gsmsv.demo.state.v1.vms')).toBeNull();
    expect(storage.getItem('gsmsv.demo.serverless.revision')).toBeNull();
    expect(storage.getItem('gsmsv.demo.last-role.v1')).toBe('student');
  });

  it('ties out-of-localStorage data to the storage version and reset generation', () => {
    visit('?demo=1');
    const before = getDemoStorageGeneration();
    expect(before).toBe('v3:0');
    resetDemoState();
    expect(getDemoStorageGeneration()).not.toBe(before);
  });

  it('returns a copy of the seed so callers cannot change it', () => {
    visit('?demo=1');
    const seed = { items: ['a'] };
    readDemoState('missing', seed).items.push('b');
    expect(seed.items).toEqual(['a']);
  });
});

describe('isDemoStateKey', () => {
  it('matches both workspace and fixture storage keys', () => {
    expect(isDemoStateKey('gsmsv.demo.state.v3.profile', 'profile')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.fixture.v3.profile', 'profile')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.state.v3.vms')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.state.v3.vms', 'profile')).toBe(false);
    expect(isDemoStateKey('gsmsv.demo.state.v2.profile', 'profile')).toBe(false);
    expect(isDemoStateKey('gsmsv.session.user')).toBe(false);
    expect(isDemoStateKey(null)).toBe(false);
  });
});
