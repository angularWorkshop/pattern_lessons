import type { AsyncFn, CachedFn, Clock } from './types';

// TODO: return a function with the same call shape as fn that remembers answers
// by arguments for ttlMs, plus invalidate(...args) and clear().
export function withCache<A extends unknown[], R>(fn: AsyncFn<A, R>, ttlMs: number, clock: Clock): CachedFn<A, R> {
  throw new Error('Not implemented: withCache');
}
