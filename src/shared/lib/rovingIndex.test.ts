import { describe, expect, it } from 'vitest';
import { getNextEnabledIndex } from './rovingIndex';

describe('getNextEnabledIndex', () => {
  const flags = [false, true, false, false, true];

  it('moves forward and backward while skipping disabled items', () => {
    expect(getNextEnabledIndex(flags, 0, 1)).toBe(2);
    expect(getNextEnabledIndex(flags, 2, 1)).toBe(3);
    expect(getNextEnabledIndex(flags, 3, -1)).toBe(2);
    expect(getNextEnabledIndex(flags, 2, -1)).toBe(0);
  });

  it('wraps around at both ends', () => {
    expect(getNextEnabledIndex(flags, 3, 1)).toBe(0);
    expect(getNextEnabledIndex(flags, 0, -1)).toBe(3);
  });

  it('starts from the first or last enabled item when nothing is active', () => {
    expect(getNextEnabledIndex(flags, -1, 1)).toBe(0);
    expect(getNextEnabledIndex(flags, -1, -1)).toBe(3);
    expect(getNextEnabledIndex([true, false, false, true], -1, 1)).toBe(1);
  });

  it('treats a disabled current index like no active item', () => {
    expect(getNextEnabledIndex(flags, 1, 1)).toBe(0);
    expect(getNextEnabledIndex(flags, 4, -1)).toBe(3);
  });

  it('jumps to the first or last enabled item', () => {
    expect(getNextEnabledIndex([true, false, false, true], 2, 'first')).toBe(1);
    expect(getNextEnabledIndex([true, false, false, true], 1, 'last')).toBe(2);
  });

  it('returns -1 when every item is disabled or the list is empty', () => {
    expect(getNextEnabledIndex([true, true], 0, 1)).toBe(-1);
    expect(getNextEnabledIndex([true, true], -1, 'first')).toBe(-1);
    expect(getNextEnabledIndex([], -1, -1)).toBe(-1);
  });

  it('stays on the only enabled item', () => {
    expect(getNextEnabledIndex([true, false, true], 1, 1)).toBe(1);
    expect(getNextEnabledIndex([true, false, true], 1, -1)).toBe(1);
  });
});
