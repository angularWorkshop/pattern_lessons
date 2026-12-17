import { AnalyticsError } from './analytics';
import type { SdkCallback } from './analytics-sdk';

// TODO: turn an SDK function that takes a callback last into a function that returns a Promise.
// The SDK reports errors as plain { code, message } objects; the platform expects an AnalyticsError.
export function promisify<A extends unknown[], T>(
  fn: (...args: [...A, SdkCallback<T>]) => void,
): (...args: A) => Promise<T> {
  throw new Error('Not implemented: promisify');
}
