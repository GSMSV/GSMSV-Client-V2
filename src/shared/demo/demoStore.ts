import { isDemoMode, isDemoStateKey, readDemoState, writeDemoState } from './demoMode';

/** 목데이터 조각이 바뀌었음을 같은 탭에 알리는 이벤트. `detail.slice`에 바뀐 조각 이름이 담긴다. */
export const DEMO_STATE_CHANGE_EVENT = 'gsmsv:demo-state-change';
/** Database 목데이터가 바뀌었을 때(다른 탭 포함) 보내는 이벤트. */
export const DEMO_DATABASE_STATE_CHANGE_EVENT = 'gsmsv:demo-database-state-change';
/** Serverless 목데이터가 바뀌었을 때(다른 탭 포함) 보내는 이벤트. */
export const DEMO_SERVERLESS_STATE_CHANGE_EVENT = 'gsmsv:demo-serverless-state-change';

export interface DemoStateChangeDetail {
  slice: string;
}

/**
 * 조각이 바뀌었음을 같은 탭에 알린다. 다른 탭은 브라우저의 `storage` 이벤트로 알게 되고,
 * `subscribeDemoState`가 두 경로를 하나로 묶는다. `event`를 주면 그 이름의 이벤트도 함께 보낸다.
 */
export function notifyDemoStateChange(slice: string, event?: string): void {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  window.dispatchEvent(new CustomEvent<DemoStateChangeDetail>(DEMO_STATE_CHANGE_EVENT, { detail: { slice } }));
  if (event) window.dispatchEvent(new Event(event));
}

/**
 * 조각이 바뀌면(같은 탭의 저장, 다른 탭의 저장, 체험 초기화) `listener`를 부른다.
 * `slice`가 함수이면 조각 이름을 받아 관심 있는지 판단한다. 해제 함수를 돌려준다.
 */
export function subscribeDemoState(slice: string | ((slice: string) => boolean), listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return () => undefined;
  const matches = (name: string) => typeof slice === 'function' ? slice(name) : name === slice;
  const onLocal = (event: Event) => {
    const detail = (event as CustomEvent<DemoStateChangeDetail>).detail;
    if (detail && matches(detail.slice)) listener();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === 'gsmsv.demo.reset.generation') {
      listener();
      return;
    }
    const name = demoSliceFromKey(event.key);
    if (name !== null && matches(name)) listener();
  };
  window.addEventListener(DEMO_STATE_CHANGE_EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(DEMO_STATE_CHANGE_EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}

function demoSliceFromKey(key: string): string | null {
  if (!isDemoStateKey(key)) return null;
  // 접두사는 `gsmsv.demo.<종류>.v<번호>.` 꼴이다.
  const match = /^gsmsv\.demo\.[^.]+\.v\d+\.(.+)$/.exec(key);
  return match ? match[1] : null;
}

export interface DemoStoreOptions<T> {
  /** 저장소 키 끝에 붙는 조각 이름. */
  slice: string;
  /** 저장된 값이 없거나 형식이 틀릴 때 쓰는 초기값. Figma 목데이터·체험 공간을 나눌 때는 함수로 준다. */
  seed: T | (() => T);
  /** 저장된 값이 올바른 형식인지. 틀리면 seed로 시작한다. */
  validate?: (value: unknown) => value is T;
  /** 바뀔 때 함께 보낼 이벤트 이름(예: DEMO_DATABASE_STATE_CHANGE_EVENT). */
  event?: string;
}

export interface DemoStore<T> {
  readonly slice: string;
  /** 현재 값을 복사해 돌려준다. 돌려받은 값을 고쳐도 저장소는 바뀌지 않는다. */
  get(): T;
  /** 값을 저장하고 구독자에게 알린다. 저장하지 못하면 false. */
  save(value: T): boolean;
  /** 현재 값을 고쳐 저장한다. `recipe`가 값을 돌려주면 그 값을, 아니면 고친 초안을 저장한다. */
  update(recipe: (draft: T) => T | void): boolean;
  /** 값이 바뀌면(다른 탭 포함) `listener`를 부른다. 해제 함수를 돌려준다. */
  subscribe(listener: () => void): () => void;
}

const bridgedSlices = new Set<string>();

/** 다른 탭에서 바뀐 조각을 이 탭의 이름 있는 이벤트로 다시 알린다. 조각마다 한 번만 건다. */
function bridgeCrossTabEvent(slice: string, event: string) {
  if (bridgedSlices.has(slice) || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  bridgedSlices.add(slice);
  window.addEventListener('storage', (storageEvent: StorageEvent) => {
    if (storageEvent.key === null || storageEvent.key === 'gsmsv.demo.reset.generation' || demoSliceFromKey(storageEvent.key) === slice) {
      window.dispatchEvent(new Event(event));
    }
  });
}

/**
 * 브라우저에 저장하는 목데이터 조각 하나를 다루는 저장소를 만든다.
 * 읽기는 항상 복사본을 돌려주고, 저장하면 같은 탭에는 이벤트로, 다른 탭에는 `storage` 이벤트로 알린다.
 */
export function createDemoStore<T>({ slice, seed, validate, event }: DemoStoreOptions<T>): DemoStore<T> {
  const seedValue = () => structuredClone(typeof seed === 'function' ? (seed as () => T)() : seed);

  function get(): T {
    if (event) bridgeCrossTabEvent(slice, event);
    if (!isDemoMode()) return seedValue();
    const stored = readDemoState<unknown>(slice, undefined);
    if (stored === undefined || stored === null) return seedValue();
    if (validate && !validate(stored)) return seedValue();
    return stored as T;
  }

  function save(value: T): boolean {
    if (!writeDemoState(slice, value)) return false;
    notifyDemoStateChange(slice, event);
    return true;
  }

  return {
    slice,
    get,
    save,
    update(recipe) {
      const draft = get();
      const next = recipe(draft);
      return save(next === undefined ? draft : next);
    },
    subscribe(listener) {
      if (event) bridgeCrossTabEvent(slice, event);
      return subscribeDemoState(slice, listener);
    },
  };
}
