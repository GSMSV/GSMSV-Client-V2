import { expect, it } from 'vitest';
import { keyByOccurrence } from './keyByOccurrence';

it('keeps repeated lines distinct and stable when another line is prepended', () => {
  const before = keyByOccurrence(['ok', 'ok', 'done']);
  expect(new Set(before.map(line => line.key)).size).toBe(3);
  expect(keyByOccurrence(['start', 'ok', 'ok', 'done']).slice(1)).toEqual(before);
});
