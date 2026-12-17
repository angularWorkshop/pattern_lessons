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

export function delayBefore(retryNumber: number, policy: RetryPolicy): number {
  return Math.min(policy.baseDelayMs * 2 ** (retryNumber - 1), policy.maxDelayMs);
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function retry<T>(
  task: (attempt: number) => Promise<T>,
  policy: RetryPolicy,
  onRetry?: (info: RetryInfo) => void,
): Promise<T> {
  if (policy.attempts < 1) throw new Error('Attempts must be at least 1');
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt >= policy.attempts || !policy.shouldRetry(error)) throw error;
      const delayMs = delayBefore(attempt, policy);
      onRetry?.({ attempt, delayMs, error });
      await sleep(delayMs);
    }
  }
}
