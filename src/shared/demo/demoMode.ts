const demoModeKey = 'gsmsv.demo.mode.v2';
const workspaceStatePrefix = 'gsmsv.demo.state.v2.';
const fixtureStatePrefix = 'gsmsv.demo.state.v1.';
const demoResetGenerationKey = 'gsmsv.demo.reset.generation';

export function getDemoResetGeneration(): string {
  if (typeof window === 'undefined') return '0';
  try {
    return window.localStorage.getItem(demoResetGenerationKey) ?? '0';
  } catch {
    return '0';
  }
}

export function isDemoMode(): boolean {
  return typeof window !== 'undefined';
}

function requestedMode(search: string) {
  const value = new URLSearchParams(search).get('demo');
  return value === '1' || value === 'fixture' ? value : null;
}

export function isDemoFixtureMode(): boolean {
  if (typeof window === 'undefined') return false;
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
  const mode = requestedMode(search);
  if (mode) persistDemoMode(mode);
}

/**
 * `storage` 이벤트의 키가 목데이터 저장소 키인지. `slice`를 주면 그 조각만 본다.
 * 체험 공간(v2)과 Figma 목데이터(v1)는 접두사가 다르므로 둘 다 확인한다.
 */
export function isDemoStateKey(key: string | null, slice?: string): boolean {
  if (key === null) return false;
  return [workspaceStatePrefix, fixtureStatePrefix].some(prefix => slice === undefined ? key.startsWith(prefix) : key === prefix + slice);
}

function demoStateKey(slice: string): string {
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

export function readDemoState<T>(slice: string, seed: T): T {
  if (!isDemoMode() || typeof window === 'undefined') return seed;

  try {
    const raw = window.localStorage.getItem(demoStateKey(slice));
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as { version?: unknown; value?: unknown };
    if (parsed.version !== 1 || parsed.value === undefined) return seed;
    return parsed.value as T;
  } catch {
    return seed;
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
  if (typeof window === 'undefined') return;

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
  resetDemoState();
  if (typeof window !== 'undefined') window.location.assign('/');
}
