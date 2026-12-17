import { AnalyticsError } from './analytics';
import type { SdkCallback } from './analytics-sdk';

export function promisify<A extends unknown[], T>(
  fn: (...args: [...A, SdkCallback<T>]) => void,
): (...args: A) => Promise<T> {
  return (...args) =>
    new Promise<T>((resolve, reject) => {
      fn(...args, (error, result) => {
        if (error) reject(new AnalyticsError(error.code, error.message));
        else resolve(result as T);
      });
    });
}
