import type { AsyncFn, Clock, TimingReport } from './types';

export function withTiming<A extends unknown[], R>(
  name: string,
  fn: AsyncFn<A, R>,
  clock: Clock,
  report: TimingReport,
): AsyncFn<A, R> {
  return async (...args) => {
    const startedAt = clock.now();
    try {
      const result = await fn(...args);
      report(name, clock.now() - startedAt, true);
      return result;
    } catch (error) {
      report(name, clock.now() - startedAt, false);
      throw error;
    }
  };
}
