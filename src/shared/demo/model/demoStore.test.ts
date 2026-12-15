import { afterEach, describe, expect, it, vi } from 'vitest';
import { isDemoFixtureMode } from './demoMode';
import { createDemoStore, DEMO_DATABASE_STATE_CHANGE_EVENT, DEMO_STATE_CHANGE_EVENT, subscribeDemoState } from './demoStore';

class MemoryStorage {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
}

/** 브라우저 창 하나. 이벤트는 실제 EventTarget으로 보낸다. */
function visit(search: string, storage = new MemoryStorage()) {
  const events = new EventTarget();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      location: { search },
      localStorage: storage,
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      dispatchEvent: events.dispatchEvent.bind(events),
    },
  });
  return storage;
}

/** 다른 탭이 같은 키를 저장했을 때 브라우저가 보내는 `storage` 이벤트. */
function storageEventFromOtherTab(key: string | null) {
  window.dispatchEvent(Object.assign(new Event('storage'), { key }));
}

afterEach(() => { Reflect.deleteProperty(globalThis, 'window'); });

interface Counter { count: number; tags: string[] }
const isCounter = (value: unknown): value is Counter =>
  Boolean(value && typeof value === 'object' && typeof (value as Counter).count === 'number' && Array.isArray((value as Counter).tags));

describe('createDemoStore', () => {
  it('returns a copy of the seed that callers can change without touching the seed', () => {
    visit('?demo=1');
    const seed: Counter = { count: 0, tags: [] };
    const store = createDemoStore({ slice: 'test.counter', seed, validate: isCounter });

    const first = store.get();
    first.count = 5;
    first.tags.push('changed');

    expect(seed).toEqual({ count: 0, tags: [] });
    expect(store.get()).toEqual({ count: 0, tags: [] });
  });

  it('chooses the seed per mode when given a function', () => {
    const storage = visit('?demo=1');
    const store = createDemoStore<string[]>({ slice: 'test.list', seed: () => (isDemoFixtureMode() ? ['figma'] : []) });
    expect(store.get()).toEqual([]);
    visit('?demo=fixture', storage);
    expect(store.get()).toEqual(['figma']);
  });

  it('saves, reads back and keeps workspace and fixture data apart', () => {
    const storage = visit('?demo=1');
    const store = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] }, validate: isCounter });

    expect(store.save({ count: 2, tags: ['a'] })).toBe(true);
    expect(store.get()).toEqual({ count: 2, tags: ['a'] });
    expect(storage.getItem('gsmsv.demo.state.v3.test.counter')).not.toBeNull();

    visit('?demo=fixture', storage);
    expect(store.get()).toEqual({ count: 0, tags: [] });
  });

  it('falls back to the seed when the stored value has the wrong shape', () => {
    const storage = visit('?demo=1');
    storage.setItem('gsmsv.demo.state.v3.test.counter', JSON.stringify({ version: 1, value: { count: 'many' } }));
    const store = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] }, validate: isCounter });
    expect(store.get()).toEqual({ count: 0, tags: [] });
  });

  it('updates with a recipe that changes the draft or returns a new value', () => {
    visit('?demo=1');
    const store = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] }, validate: isCounter });

    expect(store.update(draft => { draft.count += 1; })).toBe(true);
    expect(store.update(draft => ({ ...draft, tags: [...draft.tags, 'b'] }))).toBe(true);
    expect(store.get()).toEqual({ count: 1, tags: ['b'] });
  });

  it('notifies same-tab subscribers of its own slice only', () => {
    visit('?demo=1');
    const counter = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] } });
    const other = createDemoStore<string[]>({ slice: 'test.other', seed: [] });
    const listener = vi.fn<() => void>();
    const unsubscribe = counter.subscribe(listener);

    counter.save({ count: 1, tags: [] });
    other.save(['x']);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    counter.save({ count: 2, tags: [] });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('notifies subscribers when another tab saves the slice or resets the demo', () => {
    visit('?demo=1');
    const store = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] } });
    const listener = vi.fn<() => void>();
    store.subscribe(listener);

    storageEventFromOtherTab('gsmsv.demo.state.v3.test.counter');
    storageEventFromOtherTab('gsmsv.demo.fixture.v3.test.counter');
    storageEventFromOtherTab('gsmsv.demo.state.v3.test.other');
    storageEventFromOtherTab('gsmsv.session.user');
    expect(listener).toHaveBeenCalledTimes(2);

    storageEventFromOtherTab('gsmsv.demo.reset.generation');
    storageEventFromOtherTab(null);
    expect(listener).toHaveBeenCalledTimes(4);
  });

  it('sends its named event for same-tab saves and changes from other tabs', () => {
    visit('?demo=1');
    const store = createDemoStore<Counter>({ slice: 'test.named', seed: { count: 0, tags: [] }, event: DEMO_DATABASE_STATE_CHANGE_EVENT });
    const named = vi.fn<(event: Event) => void>();
    const generic = vi.fn<(event: Event) => void>();
    window.addEventListener(DEMO_DATABASE_STATE_CHANGE_EVENT, named);
    window.addEventListener(DEMO_STATE_CHANGE_EVENT, generic);

    store.get();
    store.save({ count: 1, tags: [] });
    expect(named).toHaveBeenCalledTimes(1);
    expect(generic).toHaveBeenCalledTimes(1);
    expect((generic.mock.calls[0][0] as CustomEvent).detail).toEqual({ slice: 'test.named' });

    storageEventFromOtherTab('gsmsv.demo.state.v3.test.named');
    expect(named).toHaveBeenCalledTimes(2);
  });

  it('does not save or notify outside the browser', () => {
    const store = createDemoStore<Counter>({ slice: 'test.counter', seed: { count: 0, tags: [] } });
    expect(store.save({ count: 1, tags: [] })).toBe(false);
    expect(store.get()).toEqual({ count: 0, tags: [] });
    expect(subscribeDemoState('test.counter', () => undefined)()).toBeUndefined();
  });
});
