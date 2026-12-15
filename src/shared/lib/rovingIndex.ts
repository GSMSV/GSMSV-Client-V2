export type RovingMove = 1 | -1 | 'first' | 'last';

/**
 * 비활성 항목을 건너뛰고 다음으로 활성화할 항목의 index를 구한다.
 * `currentIndex`가 활성 항목이 아니면 1은 첫 활성 항목, -1은 마지막 활성 항목으로 간다.
 * 활성 항목이 하나도 없으면 -1을 돌려준다.
 */
export function getNextEnabledIndex(disabled: readonly boolean[], currentIndex: number, move: RovingMove): number {
  const enabled = disabled.flatMap((isDisabled, index) => (isDisabled ? [] : [index]));
  if (enabled.length === 0) return -1;
  if (move === 'first') return enabled[0];
  if (move === 'last') return enabled[enabled.length - 1];
  const position = enabled.indexOf(currentIndex);
  if (position < 0) return move === 1 ? enabled[0] : enabled[enabled.length - 1];
  return enabled[(position + move + enabled.length) % enabled.length];
}
