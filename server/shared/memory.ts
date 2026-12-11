export interface Repo<T> {
  list(): Promise<T[]>;
  get(key: string): Promise<T | undefined>;
  save(item: T): Promise<void>;
  remove(key: string): Promise<void>;
}

const clone = <T,>(v: T): T => structuredClone(v);

/** In-memory repository. Copies on the way in and out so callers can't mutate stored rows. */
export function memoryRepo<T>(rows: T[], keyOf: (t: T) => string): Repo<T> {
  const m = new Map(rows.map((r) => [keyOf(r), clone(r)]));
  return {
    list: async () => [...m.values()].map((v) => clone(v)),
    get: async (k) => { const v = m.get(k); return v && clone(v); },
    save: async (t) => { m.set(keyOf(t), clone(t)); },
    remove: async (k) => { m.delete(k); },
  };
}

/** Next sequential id after the highest existing one, e.g. idSequence("ORD-", ids)() -> "ORD-1043". */
export function idSequence(prefix: string, existing: string[]) {
  let n = Math.max(0, ...existing.map((id) => Number(id.slice(prefix.length))));
  return () => `${prefix}${++n}`;
}
