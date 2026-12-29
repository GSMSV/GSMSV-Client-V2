import { ApiRequestError } from './requestJson';

interface CursorPage<T> {
  items: T[];
  next_cursor?: string | null;
}

/** 서버 커서는 해석하지 않는다. 잘못된 페이지나 반복 커서에서 부분 목록을 성공으로 돌려주지 않는다. */
export async function collectPages<T>(
  loadPage: (query: { limit: number; cursor?: string }) => Promise<CursorPage<T>>,
  limit = 100,
): Promise<T[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('List limit must be an integer from 1 to 100');
  const items: T[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await loadPage({ limit, cursor });
    if (!Array.isArray(page?.items) || (page.next_cursor != null && typeof page.next_cursor !== 'string')) {
      throw new ApiRequestError(200, 'INVALID_RESPONSE');
    }
    items.push(...page.items);
    cursor = page.next_cursor ?? undefined;
    if (cursor && seen.has(cursor)) throw new Error('List returned a repeated cursor');
    if (cursor) seen.add(cursor);
  } while (cursor);
  return items;
}
