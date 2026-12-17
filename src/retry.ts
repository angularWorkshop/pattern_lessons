export interface RetryPolicy {
  // How many times the task may run in total, the first try included.
  attempts: number;
  // Pause before the second try; every next pause is twice as long.
  baseDelayMs: number;
  // No pause is longer than this.
  maxDelayMs: number;
  // false means the error will not go away on its own: give up at once.
  shouldRetry: (error: unknown) => boolean;
}

export interface RetryInfo {
  attempt: number;
  delayMs: number;
  error: unknown;
}

// TODO: the pause before retry number retryNumber (1 is the pause after the first failed try).
export function delayBefore(retryNumber: number, policy: RetryPolicy): number {
  throw new Error('Not implemented: delayBefore');
}

// TODO: run the task, and while it fails with an error worth retrying and tries are left,
// pause and run it again. The caller gets the result or the last error.
export async function retry<T>(
  task: (attempt: number) => Promise<T>,
  policy: RetryPolicy,
  onRetry?: (info: RetryInfo) => void,
): Promise<T> {
  throw new Error('Not implemented: retry');
}
