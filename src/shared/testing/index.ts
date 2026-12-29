import { IDBFactory } from 'fake-indexeddb';
import { vi } from 'vitest';

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();

  get length() { return this.data.size; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  clear() { this.data.clear(); }
}

/** 기본값으로 호출할 때마다 저장소가 비어 있는 새 브라우저 환경을 만든다. */
export function visitDemo(search = '?demo=1', localStorage: Storage = new MemoryStorage()) {
  vi.stubGlobal('window', Object.assign(new EventTarget(), {
    location: { search },
    indexedDB: new IDBFactory(),
    localStorage,
    sessionStorage: new MemoryStorage(),
  }));
  return localStorage;
}
