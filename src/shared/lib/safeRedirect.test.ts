import { describe, expect, it } from 'vitest';
import { getSafeRedirect } from './safeRedirect';

describe('getSafeRedirect', () => {
  it.each([
    ['/apps', '/apps'],
    ['/teams/1?tab=vm#top', '/teams/1?tab=vm#top'],
  ])('keeps same-origin path %s', (input, expected) => {
    expect(getSafeRedirect(input)).toBe(expected);
  });

  it.each([
    undefined, null, 42, '', 'apps', 'https://evil.example', '//evil.example', '/a/..//evil.example', '/\\evil.example',
    '/\tevil', '\\\\evil.example', 'javascript:alert(1)',
  ])('falls back for %p', input => {
    expect(getSafeRedirect(input)).toBe('/');
  });

  it('uses the given fallback', () => {
    expect(getSafeRedirect('//evil', '/home')).toBe('/home');
  });
});
