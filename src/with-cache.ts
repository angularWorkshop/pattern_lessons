import type { AsyncFn, CachedFn, Clock } from './types';

interface Entry<R> {
  promise: Promise<R>;
  storedAt: number;
}

export function withCache<A extends unknown[], R>(fn: AsyncFn<A, R>, ttlMs: number, clock: Clock): CachedFn<A, R> {
  const entries = new Map<string, Entry<R>>();
  const keyOf = (args: A) => JSON.stringify(args);

  const cached = (...args: A): Promise<R> => {
    const key = keyOf(args);
    const entry = entries.get(key);
    if (entry && clock.now() - entry.storedAt < ttlMs) return entry.promise;

    const promise = fn(...args);
    entries.set(key, { promise, storedAt: clock.now() });
    promise.catch(() => {
      if (entries.get(key)?.promise === promise) entries.delete(key);
    });
    return promise;
  };

  return Object.assign(cached, {
    invalidate: (...args: A) => {
      entries.delete(keyOf(args));
    },
    clear: () => entries.clear(),
  });
}
