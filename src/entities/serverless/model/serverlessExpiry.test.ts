import { describe, expect, it } from 'vitest';
import {
  formatServerlessExpiry,
  formatServerlessExpiryLabel,
  getServerlessExpiryDaysLeft,
  getServerlessExtendedExpiry,
  parseServerlessExpiry,
} from './serverlessExpiry';

const at = (iso: string) => Date.parse(iso);

describe('serverlessExpiry', () => {
  it('KST 날짜를 읽고 같은 형식으로 다시 쓴다', () => {
    expect(parseServerlessExpiry('2026. 10. 06.')).toBe(at('2026-10-06T00:00:00+09:00'));
    expect(parseServerlessExpiry('10월 6일')).toBeNaN();
    expect(formatServerlessExpiry(at('2026-10-06T23:59:00+09:00'))).toBe('2026. 10. 6.');
  });

  it('정지 시각 안내는 그날 14:00으로 쓴다', () => {
    expect(formatServerlessExpiryLabel('2026. 10. 06.')).toBe('10월 6일 14:00');
    expect(formatServerlessExpiryLabel('곧')).toBe('곧');
  });

  it('Figma 목데이터 기준 시각이면 시안 문구와 같은 값을 만든다', () => {
    const fixtureNow = at('2026-09-29T14:34:12+09:00');
    expect(getServerlessExpiryDaysLeft('2026. 10. 06.', fixtureNow)).toBe(7);
    expect(formatServerlessExpiryLabel(getServerlessExtendedExpiry('2026. 10. 06.', fixtureNow))).toBe('10월 20일 14:00');
  });

  it('남은 날짜는 정지 시각(14:00)까지 올림하고 지났으면 0 이하를 돌려준다', () => {
    expect(getServerlessExpiryDaysLeft('2026. 10. 06.', at('2026-10-06T13:00:00+09:00'))).toBe(1);
    expect(getServerlessExpiryDaysLeft('2026. 10. 06.', at('2026-10-06T14:00:00+09:00'))).toBe(0);
    expect(getServerlessExpiryDaysLeft('2026. 10. 06.', at('2026-10-10T14:00:00+09:00'))).toBe(-4);
    expect(getServerlessExpiryDaysLeft('곧', 0)).toBeNull();
  });

  it('이미 만료됐으면 지금부터 14일을 더해 연장한다', () => {
    expect(getServerlessExtendedExpiry('2026. 10. 06.', at('2026-11-28T12:00:00+09:00'))).toBe('2026. 12. 12.');
  });
});
