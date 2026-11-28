import { afterEach, describe, expect, it, vi } from 'vitest';
import { createId } from './id';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('createId', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('returns a v4 UUID', () => {
    expect(createId()).toMatch(uuid);
  });

  it('falls back to getRandomValues outside secure contexts', () => {
    const real = globalThis.crypto;
    vi.stubGlobal('crypto', { getRandomValues: real.getRandomValues.bind(real) });
    expect(createId()).toMatch(uuid);
  });
});
