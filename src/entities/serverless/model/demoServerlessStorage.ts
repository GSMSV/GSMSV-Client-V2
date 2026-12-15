import { createDemoStore, DEMO_SERVERLESS_STATE_CHANGE_EVENT, getDemoStorageGeneration, isDemoFixtureMode, writeDemoState } from '../../../shared/demo';

const databaseName = 'gsmsv-demo-serverless';
const databaseVersion = 1;
const storeName = 'state';
const stateId = () => isDemoFixtureMode() ? 'current-fixture' : 'current-workspace';
const mirrorSlice = 'serverless.functions';

/**
 * localStorage에 두는 동기 읽기용 사본. 함수 실행 기록이 커질 수 있어 원본은 IndexedDB에 두고,
 * 바뀜 알림(같은 탭 이벤트·다른 탭 `storage` 이벤트)은 다른 목데이터와 같은 방식으로 이 사본을 통해 보낸다.
 */
const mirror = createDemoStore<unknown>({ slice: mirrorSlice, seed: undefined, event: DEMO_SERVERLESS_STATE_CHANGE_EVENT });

export class DemoServerlessStorageError extends Error {
  constructor() {
    super('데모 서버리스 데이터를 저장하지 못했습니다. 브라우저 저장 공간을 확인한 뒤 다시 시도해 주세요.');
    this.name = 'DemoServerlessStorageError';
  }
}

type StoredRecord<T> = { id: string; generation: string; value: T };
type Normalized<T> = { value: T; changed: boolean };

let databasePromise: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === 'undefined' || !window.indexedDB) return Promise.reject(new DemoServerlessStorageError());
  if (databasePromise) return databasePromise;

  const pending = new Promise<IDBDatabase>((resolve, reject) => {
    const request = window.indexedDB.open(databaseName, databaseVersion);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName, { keyPath: 'id' });
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => {
        request.result.close();
        databasePromise = undefined;
      };
      resolve(request.result);
    };
    request.onerror = () => reject(new DemoServerlessStorageError());
    request.onblocked = () => reject(new DemoServerlessStorageError());
  }).catch(error => {
    databasePromise = undefined;
    throw error instanceof DemoServerlessStorageError ? error : new DemoServerlessStorageError();
  });
  databasePromise = pending;
  return pending;
}

/** Serverless 목데이터가 바뀌면(다른 탭 포함) `subscriber`를 부른다. 창으로 돌아올 때도 다시 읽게 한다. */
export function subscribeDemoServerlessState(subscriber: () => void): () => void {
  const unsubscribe = mirror.subscribe(subscriber);
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return unsubscribe;
  window.addEventListener('focus', subscriber);
  return () => {
    unsubscribe();
    window.removeEventListener('focus', subscriber);
  };
}

/** 동기 읽기용 사본. 없으면 undefined. */
export function readDemoServerlessMirror(): unknown {
  return mirror.get();
}

/** Loads or changes the authoritative state in one cross-tab atomic IndexedDB transaction. */
export async function transactDemoServerlessState<T, R>(
  seed: T,
  normalize: (value: unknown) => Normalized<T>,
  update?: (value: T) => R,
): Promise<{ state: T; result: R | undefined }> {
  const database = await openDatabase();
  const generation = getDemoStorageGeneration();

  const snapshot = await new Promise<{ state: T; result: R | undefined; changed: boolean }>((resolve, reject) => {
    let transaction: IDBTransaction;
    try {
      transaction = database.transaction(storeName, 'readwrite');
    } catch {
      reject(new DemoServerlessStorageError());
      return;
    }

    const store = transaction.objectStore(storeName);
    const recordId = stateId();
    const request = store.get(recordId) as IDBRequest<StoredRecord<T> | undefined>;
    let state = seed;
    let result: R | undefined;
    let changed = false;

    request.onsuccess = () => {
      try {
        const stored = request.result;
        const source = stored?.generation === generation ? stored.value : mirror.get() ?? seed;
        const normalized = normalize(source);
        state = normalized.value;
        changed = !stored || stored.generation !== generation || normalized.changed;
        if (update) {
          const beforeUpdate = JSON.stringify(state);
          result = update(state);
          if (JSON.stringify(state) !== beforeUpdate) changed = true;
        }
        if (changed) store.put({ id: recordId, generation, value: state } satisfies StoredRecord<T>);
      } catch {
        try { transaction.abort(); } catch { /* transaction may already be inactive */ }
      }
    };
    request.onerror = () => {
      try { transaction.abort(); } catch { /* transaction may already be inactive */ }
    };
    transaction.oncomplete = () => {
      resolve({ state: structuredClone(state), result, changed });
    };
    transaction.onerror = () => reject(new DemoServerlessStorageError());
    transaction.onabort = () => reject(new DemoServerlessStorageError());
  });
  // localStorage is kept as a synchronous read mirror for existing callers.
  // IndexedDB is authoritative; mirror failures do not turn a committed
  // transaction into a reported failure. Only real changes notify subscribers.
  if (snapshot.changed) mirror.save(snapshot.state);
  else writeDemoState(mirrorSlice, snapshot.state);
  return { state: snapshot.state, result: snapshot.result };
}
