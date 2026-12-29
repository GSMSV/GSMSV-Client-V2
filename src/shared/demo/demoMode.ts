const demoModeKey = 'gsmsv.demo.mode.v2';
/**
 * 목데이터 저장 형식 버전. 올리면 예전 형식으로 저장된 체험 데이터를 한 번 지우고 처음부터 시작한다.
 * 예전 형식을 옮기는 코드는 두지 않는다.
 */
export const DEMO_STORAGE_VERSION = 3;
const workspaceStatePrefix = `gsmsv.demo.state.v${DEMO_STORAGE_VERSION}.`;
const fixtureStatePrefix = `gsmsv.demo.fixture.v${DEMO_STORAGE_VERSION}.`;
const demoResetGenerationKey = 'gsmsv.demo.reset.generation';
/** 지금 형식이 아닌 예전 목데이터 키. 처음 읽을 때 지운다. */
const legacyStateKeyPattern = /^gsmsv\.demo\.(?:state\.v[12]\.|serverless\.revision$)/;
let purgedStorage: Storage | undefined;

function purgeLegacyDemoState(): void {
  if (!isDemoMode()) return;
  try {
    if (purgedStorage === window.localStorage) return;
    purgedStorage = window.localStorage;
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key && legacyStateKeyPattern.test(key)) window.localStorage.removeItem(key);
    }
  } catch {
    // Legacy cleanup is best effort; the new prefixes never read the old keys.
  }
}

export function getDemoResetGeneration(): string {
  if (!isDemoMode()) return '0';
  try {
    return window.localStorage.getItem(demoResetGenerationKey) ?? '0';
  } catch {
    return '0';
  }
}

/**
 * 저장 형식 버전과 체험 초기화 세대를 합친 값. IndexedDB처럼 localStorage 밖에 둔 목데이터가
 * 지금 세대에 저장된 것인지 확인할 때 쓴다.
 */
export function getDemoStorageGeneration(): string {
  return `v${DEMO_STORAGE_VERSION}:${getDemoResetGeneration()}`;
}

export function isDemoMode(): boolean {
  return import.meta.env.VITE_DATA_MODE !== 'api' && typeof window !== 'undefined';
}

function requestedMode(search: string) {
  const value = new URLSearchParams(search).get('demo');
  return value === '1' || value === 'fixture' ? value : null;
}

export function isDemoFixtureMode(): boolean {
  if (!isDemoMode()) return false;
  const requested = requestedMode(window.location.search);
  if (requested) return requested === 'fixture';
  try {
    return window.localStorage.getItem(demoModeKey) === 'fixture';
  } catch {
    return false;
  }
}

/** 렌더링 중에는 읽기만 하고 명시적인 모드 변경은 라우터에서 한 번 저장한다. */
export function applyDemoMode(search: string): void {
  if (!isDemoMode()) return;
  const mode = requestedMode(search);
  if (mode) persistDemoMode(mode);
}

/**
 * `storage` 이벤트의 키가 목데이터 저장소 키인지. `slice`를 주면 그 조각만 본다.
 * 체험 공간과 Figma 목데이터는 접두사가 다르므로 둘 다 확인한다.
 */
export function isDemoStateKey(key: string | null, slice?: string): boolean {
  if (key === null) return false;
  return [workspaceStatePrefix, fixtureStatePrefix].some(prefix => slice === undefined ? key.startsWith(prefix) : key === prefix + slice);
}

function demoStateKey(slice: string): string {
  purgeLegacyDemoState();
  return `${isDemoFixtureMode() ? fixtureStatePrefix : workspaceStatePrefix}${slice}`;
}

export function persistDemoMode(mode: '1' | 'fixture' = isDemoFixtureMode() ? 'fixture' : '1'): boolean {
  if (!isDemoMode()) return false;
  try {
    window.localStorage.setItem(demoModeKey, mode);
    return true;
  } catch {
    return false;
  }
}

/**
 * 저장된 조각을 읽는다. 없거나 읽을 수 없으면 `seed`의 복사본을 돌려준다.
 * 모듈 상수를 seed로 넘겨도 호출한 쪽이 고친 값이 상수에 남지 않는다.
 */
export function readDemoState<T>(slice: string, seed: T): T {
  if (!isDemoMode() || typeof window === 'undefined') return structuredClone(seed);

  try {
    const raw = window.localStorage.getItem(demoStateKey(slice));
    if (!raw) return structuredClone(seed);
    const parsed = JSON.parse(raw) as { version?: unknown; value?: unknown };
    if (parsed.version !== 1 || parsed.value === undefined) return structuredClone(seed);
    return parsed.value as T;
  } catch {
    return structuredClone(seed);
  }
}

export function writeDemoState<T>(slice: string, value: T): boolean {
  if (!isDemoMode() || typeof window === 'undefined') return false;

  try {
    window.localStorage.setItem(demoStateKey(slice), JSON.stringify({ version: 1, value }));
    return true;
  } catch {
    return false;
  }
}

export function resetDemoState(): void {
  if (!isDemoMode()) return;

  try {
    const nextGeneration = String(Math.max(0, Number(getDemoResetGeneration()) || 0) + 1);
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith('gsmsv.demo.') && key !== demoResetGenerationKey) window.localStorage.removeItem(key);
    }
    window.localStorage.setItem(demoResetGenerationKey, nextGeneration);
  } catch {
    // Demo reset is best effort when browser storage is unavailable.
  }
}

export function stopDemoMode(): void {
  if (!isDemoMode()) return;
  resetDemoState();
  if (typeof window !== 'undefined') window.location.assign('/');
}
