/**
 * 별도 ID가 없는 로그나 로딩 카드에 내용 기반 키를 붙인다.
 * 같은 값이 반복될 때만 그 값의 등장 순서를 사용해 다른 항목의 삽입과 구분한다.
 */
export function keyByOccurrence<T>(items: readonly T[], identify: (item: T) => string = JSON.stringify) {
  const counts = new Map<string, number>();
  return items.map(item => {
    const value = identify(item);
    const occurrence = counts.get(value) ?? 0;
    counts.set(value, occurrence + 1);
    return { item, key: `${value}:${occurrence}` };
  });
}
