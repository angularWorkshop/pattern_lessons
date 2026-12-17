import type { AsyncFn, Logger } from './types';

// TODO: return a function with the same arguments and result as fn,
// which also writes to the logger when the call starts, succeeds or fails.
export function withLogging<A extends unknown[], R>(name: string, fn: AsyncFn<A, R>, logger: Logger): AsyncFn<A, R> {
  throw new Error('Not implemented: withLogging');
}
