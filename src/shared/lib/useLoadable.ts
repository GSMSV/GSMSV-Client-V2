import { useCallback, useState, type Dispatch, type SetStateAction } from 'react';
import { useRequest } from './useRequest';

export interface Loadable<T> {
  value: T | null;
  loading: boolean;
  error: boolean;
}

export function initialLoadable<T>(): Loadable<T> {
  return { value: null, loading: true, error: false };
}

type Loader<T> = (signal: AbortSignal) => Promise<T>;

/** 한 화면에서 병렬로 조회하는 데이터도 각각 성공·실패를 표시할 수 있게 한다. */
export async function loadInto<T>(
  signal: AbortSignal,
  load: Loader<T>,
  setState: Dispatch<SetStateAction<Loadable<T>>>,
) {
  if (signal.aborted) return;
  setState(previous => ({ ...previous, loading: true, error: false }));
  try {
    const value = await load(signal);
    if (!signal.aborted) setState({ value, loading: false, error: false });
  } catch {
    if (!signal.aborted) setState({ value: null, loading: false, error: true });
  }
}

/** load는 모듈 함수나 useCallback으로 고정한다. 재시도 중에도 직전 값을 보여 준다. */
export function useLoadable<T>(load: Loader<T>, enabled = true) {
  const [state, setState] = useState<Loadable<T>>(initialLoadable);
  const run = useCallback((signal: AbortSignal) => loadInto(signal, load, setState), [load]);
  const reload = useRequest(run, enabled);
  return [state, reload] as const;
}
