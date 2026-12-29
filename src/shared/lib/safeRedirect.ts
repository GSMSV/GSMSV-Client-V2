/**
 * Returns `value` only when it is a same-origin path (`/foo?x#y`); otherwise `fallback`.
 * Blocks protocol-relative (`//evil`), backslash (`/\evil`) and control-character tricks.
 */
export function getSafeRedirect(value: unknown, fallback = '/'): string {
  // oxlint-disable-next-line no-control-regex -- 제어문자를 막는 것이 목적이다.
  if (typeof value !== 'string' || !value.startsWith('/') || /[\u0000-\u001f\\]/.test(value)) return fallback;
  try {
    const base = 'https://gsmsv.invalid';
    const target = new URL(value, base);
    if (target.origin !== base || target.pathname.startsWith('//')) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
