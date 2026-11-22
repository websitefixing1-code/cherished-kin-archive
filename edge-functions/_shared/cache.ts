// Standalone in-memory TTL cache. Not used by existing functions; opt-in only.
export interface TtlCache<V> {
  get(key: string): V | undefined;
  set(key: string, value: V, ttlMs?: number): void;
  getOrLoad(key: string, load: () => Promise<V>, ttlMs?: number): Promise<V>;
  delete(key: string): void;
  size(): number;
}

export function createTtlCache<V>(defaultTtlMs: number, maxEntries = 500, now: () => number = Date.now): TtlCache<V> {
  const store = new Map<string, { v: V; exp: number }>();
  const inflight = new Map<string, Promise<V>>();
  const get = (key: string) => {
    const e = store.get(key);
    if (!e) return undefined;
    if (e.exp <= now()) { store.delete(key); return undefined; }
    return e.v;
  };
  const set = (key: string, v: V, ttlMs = defaultTtlMs) => {
    store.delete(key);
    store.set(key, { v, exp: now() + ttlMs });
    while (store.size > maxEntries) store.delete(store.keys().next().value as string);
  };
  return {
    get, set,
    delete: (k) => { store.delete(k); },
    size: () => store.size,
    async getOrLoad(key, load, ttlMs) {
      const hit = get(key);
      if (hit !== undefined) return hit;
      const running = inflight.get(key);
      if (running) return running;
      const p = load().then((v) => { set(key, v, ttlMs); return v; }).finally(() => inflight.delete(key));
      inflight.set(key, p);
      return p;
    },
  };
}
