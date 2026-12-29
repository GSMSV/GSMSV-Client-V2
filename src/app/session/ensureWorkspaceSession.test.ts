import { afterEach, describe, expect, it, vi } from 'vitest';
import { visitDemo } from '../../shared/testing';
import { getSessionUser, startDemoSession } from '../../entities/session';
import { writeDemoState } from '../../shared/demo';
import { ensureWorkspaceSession } from './ensureWorkspaceSession';

function visit() {
  visitDemo('');
}

afterEach(() => { vi.unstubAllGlobals(); });

describe('default workspace session', () => {
  it('prepares a student session before opening the ordinary home page', () => {
    visit();
    expect(getSessionUser()).toBeNull();
    ensureWorkspaceSession('/');
    expect(getSessionUser()).toMatchObject({ id: 'demo-student', role: 'user' });
  });

  it('preserves a signed-out profile for the login flow', () => {
    visit();
    expect(writeDemoState('profile', { signedOut: true })).toBe(true);
    ensureWorkspaceSession('/vms/new');
    expect(getSessionUser()).toBeNull();
  });

  it('does not replace an existing admin session', () => {
    visit();
    expect(startDemoSession('admin')).toBe(true);
    ensureWorkspaceSession('/');
    expect(getSessionUser()?.role).toBe('admin');
  });

  it('reports failure when session storage is unavailable', () => {
    visit();
    vi.spyOn(window.sessionStorage, 'setItem').mockImplementation(() => { throw new Error('storage unavailable'); });
    expect(startDemoSession('user')).toBe(false);
    expect(getSessionUser()).toBeNull();
  });

  it('leaves direct role selection available', () => {
    visit();
    ensureWorkspaceSession('/__demo/role-selection');
    expect(getSessionUser()).toBeNull();
  });
});
