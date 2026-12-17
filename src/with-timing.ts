import type { AsyncFn, Clock, TimingReport } from './types';

// TODO: return a function with the same arguments and result as fn,
// which also reports how long each call took and whether it succeeded.
export function withTiming<A extends unknown[], R>(
  name: string,
  fn: AsyncFn<A, R>,
  clock: Clock,
  report: TimingReport,
): AsyncFn<A, R> {
  throw new Error('Not implemented: withTiming');
}
