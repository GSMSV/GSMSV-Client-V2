import { afterEach, describe, expect, it, vi } from 'vitest';
import { visitDemo } from '../testing';
import { applyDemoMode, isDemoFixtureMode, isDemoMode, isDemoStateKey, readDemoState, resetDemoState, writeDemoState } from './demoMode';

afterEach(() => { vi.unstubAllGlobals(); });

describe('demo workspace mode', () => {
  it('opens the interactive workspace on the ordinary site URL', () => {
    const storage = visitDemo('');
    expect(isDemoMode()).toBe(true);
    expect(isDemoFixtureMode()).toBe(false);
    expect(writeDemoState('vms', ['new-vm'])).toBe(true);
    expect(readDemoState('vms', [] as string[])).toEqual(['new-vm']);
    expect(storage.getItem('gsmsv.demo.state.v2.vms')).not.toBeNull();
  });

  it('starts with a clean workspace while keeping Figma fixtures explicit', () => {
    const storage = visitDemo('?demo=1');
    expect(isDemoMode()).toBe(true);
    expect(isDemoFixtureMode()).toBe(false);
    expect(readDemoState('vms', [] as string[])).toEqual([]);

    visitDemo('?demo=fixture', storage);
    expect(isDemoFixtureMode()).toBe(true);
    expect(readDemoState('vms', ['figma-vm'])).toEqual(['figma-vm']);
  });

  it('persists user records separately from fixtures and clears them on reset', () => {
    const storage = visitDemo('?demo=1');
    expect(writeDemoState('vms', ['user-vm'])).toBe(true);
    expect(readDemoState('vms', [] as string[])).toEqual(['user-vm']);

    visitDemo('?demo=fixture', storage);
    expect(readDemoState('vms', ['figma-vm'])).toEqual(['figma-vm']);

    visitDemo('?demo=1', storage);
    resetDemoState();
    expect(readDemoState('vms', [] as string[])).toEqual([]);
  });
});

describe('demo URL selection', () => {
  it('does not write during reads and keeps the selection after navigation', () => {
    const storage = visitDemo('?demo=fixture');
    expect(isDemoFixtureMode()).toBe(true);
    expect(storage.length).toBe(0);
    applyDemoMode(window.location.search);
    visitDemo('', storage);
    expect(isDemoFixtureMode()).toBe(true);
    applyDemoMode('?demo=unknown');
    expect(isDemoFixtureMode()).toBe(true);
    applyDemoMode('?demo=1');
    expect(isDemoFixtureMode()).toBe(false);
  });
});

describe('isDemoStateKey', () => {
  it('matches both workspace and fixture storage keys', () => {
    expect(isDemoStateKey('gsmsv.demo.state.v2.profile', 'profile')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.state.v1.profile', 'profile')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.state.v2.vms')).toBe(true);
    expect(isDemoStateKey('gsmsv.demo.state.v2.vms', 'profile')).toBe(false);
    expect(isDemoStateKey('gsmsv.session.user')).toBe(false);
    expect(isDemoStateKey(null)).toBe(false);
  });
});
