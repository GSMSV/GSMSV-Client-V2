/**
 * Serverless 사용 기간 계산. `expiresAt`은 `2026. 10. 06.`처럼 날짜만 담고,
 * 정지 시각은 그날 14:00(KST)으로 안내한다.
 */
const DAY_MS = 86_400_000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const EXPIRY_HOUR_KST = 14;
/** 사용 기간 연장 한 번에 늘어나는 기간 */
export const serverlessExtensionMs = 14 * DAY_MS;

const expiryPattern = /^(\d{4})\. (\d{1,2})\. (\d{1,2})\.$/;

/** `expiresAt` 날짜의 0시(KST) 타임스탬프. 형식이 다르면 NaN. */
export function parseServerlessExpiry(value: string): number {
  const match = expiryPattern.exec(value.trim());
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) - KST_OFFSET_MS : NaN;
}

/** 타임스탬프를 KST 날짜 `2026. 10. 6.` 형식으로 바꾼다. */
export function formatServerlessExpiry(timestamp: number): string {
  const date = new Date(timestamp + KST_OFFSET_MS);
  return `${date.getUTCFullYear()}. ${date.getUTCMonth() + 1}. ${date.getUTCDate()}.`;
}

/** 정지 시각 안내 문구 `10월 6일 14:00`. 형식이 다르면 받은 값을 그대로 돌려준다. */
export function formatServerlessExpiryLabel(expiresAt: string): string {
  const match = expiryPattern.exec(expiresAt.trim());
  return match ? `${Number(match[2])}월 ${Number(match[3])}일 ${EXPIRY_HOUR_KST}:00` : expiresAt;
}

/** 지금 연장하면 바뀔 `expiresAt`. 이미 지났으면 지금부터 14일을 더한다. */
export function getServerlessExtendedExpiry(expiresAt: string, now: number): string {
  return formatServerlessExpiry(Math.max(now, parseServerlessExpiry(expiresAt) || 0) + serverlessExtensionMs);
}

/** 정지 시각(14:00 KST)까지 남은 날짜 수(올림). 이미 지났으면 0 이하, 형식이 다르면 null. */
export function getServerlessExpiryDaysLeft(expiresAt: string, now: number): number | null {
  const start = parseServerlessExpiry(expiresAt);
  if (Number.isNaN(start)) return null;
  return Math.ceil((start + EXPIRY_HOUR_KST * 60 * 60 * 1000 - now) / DAY_MS);
}
