import { useCallback, useEffect, useRef } from 'react';

type Load = (signal: AbortSignal) => void | Promise<void>;

/**
 * 조회를 시작하고 다시 불러오는 함수를 반환한다. load는 useCallback으로 고정한다.
 * 재시도·대상 변경·닫기·언마운트 모두 이전 요청을 중단한다.
 */
export function useRequest(load: Load, enabled = true) {
  const current = useRef<AbortController | null>(null);
  const reload = useCallback(() => {
    if (!enabled) return;
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    void load(controller.signal);
  }, [enabled, load]);

  useEffect(() => {
    reload();
    return () => {
      current.current?.abort();
      current.current = null;
    };
  }, [reload]);

  return reload;
}
