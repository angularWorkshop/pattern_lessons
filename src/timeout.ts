import { CanceledError, TimeoutError } from './errors';

export type Task<T> = (signal: AbortSignal) => Promise<T>;

// TODO: run the task with a time limit and let the caller cancel it.
// Whatever stops the task early must also abort the signal the task got.
export function withTimeout<T>(task: Task<T>, ms: number, outer?: AbortSignal): Promise<T> {
  throw new Error('Not implemented: withTimeout');
}
