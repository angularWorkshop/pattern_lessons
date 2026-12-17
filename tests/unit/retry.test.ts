import { delayBefore, retry, type RetryPolicy } from '../../src/retry.js';

const policy = (fields: Partial<RetryPolicy> = {}): RetryPolicy => ({
  attempts: 4,
  baseDelayMs: 100,
  maxDelayMs: 1000,
  shouldRetry: () => true,
  ...fields,
});

// A task that fails `failures` times and then returns 'ok'.
const flaky = (failures: number) => {
  let calls = 0;
  return vi.fn(async () => {
    calls += 1;
    if (calls <= failures) throw new Error(`fail ${calls}`);
    return 'ok';
  });
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('delayBefore', () => {
  it('doubles the pause for every retry and caps it', () => {
    const p = policy({ baseDelayMs: 100, maxDelayMs: 1000 });
    expect([1, 2, 3, 4, 5, 6].map((n) => delayBefore(n, p))).toEqual([100, 200, 400, 800, 1000, 1000]);
    expect(delayBefore(1, policy({ baseDelayMs: 250, maxDelayMs: 300 }))).toBe(250);
  });
});

describe('retry', () => {
  it('returns the first success without any pause', async () => {
    const task = flaky(0);
    await expect(retry(task, policy())).resolves.toBe('ok');
    expect(task).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('waits the base delay before the second try, not a millisecond less', async () => {
    const task = flaky(1);
    const result = retry(task, policy());
    await vi.advanceTimersByTimeAsync(99);
    expect(task).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(task).toHaveBeenCalledTimes(2);
    await expect(result).resolves.toBe('ok');
  });

  it('doubles the pause between tries and passes the try number to the task', async () => {
    const task = flaky(3);
    const result = retry(task, policy());
    await vi.advanceTimersByTimeAsync(100);
    expect(task).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(199);
    expect(task).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(task).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(400);
    await expect(result).resolves.toBe('ok');
    expect(task.mock.calls.map((call: unknown[]) => call[0])).toEqual([1, 2, 3, 4]);
  });

  it('gives up after the last try and throws the last error itself', async () => {
    const errors = [new Error('first'), new Error('second'), new Error('third')];
    const task = vi.fn(async (attempt: number) => {
      throw errors[attempt - 1];
    });
    const result = retry(task, policy({ attempts: 3 }));
    const check = expect(result).rejects.toBe(errors[2]);
    await vi.advanceTimersByTimeAsync(300);
    await check;
    expect(task).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('runs the task once with attempts: 1', async () => {
    const task = flaky(1);
    await expect(retry(task, policy({ attempts: 1 }))).rejects.toThrow('fail 1');
    expect(task).toHaveBeenCalledTimes(1);
  });

  it('stops at once on an error that shouldRetry rejects', async () => {
    const fatal = new Error('fatal');
    const shouldRetry = vi.fn((error: unknown) => error !== fatal);
    let calls = 0;
    const task = vi.fn(async () => {
      calls += 1;
      throw calls === 1 ? new Error('temporary') : fatal;
    });
    const result = retry(task, policy({ shouldRetry }));
    const check = expect(result).rejects.toBe(fatal);
    await vi.advanceTimersByTimeAsync(100);
    await check;
    expect(task).toHaveBeenCalledTimes(2);
    expect(shouldRetry).toHaveBeenNthCalledWith(2, fatal);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reports every retry before its pause', async () => {
    const onRetry = vi.fn();
    const task = flaky(2);
    const result = retry(task, policy(), onRetry);
    expect(onRetry).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(0);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRetry).toHaveBeenNthCalledWith(1, { attempt: 1, delayMs: 100, error: new Error('fail 1') });
    await vi.advanceTimersByTimeAsync(300);
    await expect(result).resolves.toBe('ok');
    expect(onRetry).toHaveBeenNthCalledWith(2, { attempt: 2, delayMs: 200, error: new Error('fail 2') });
    expect(onRetry).toHaveBeenCalledTimes(2);
  });

  it('refuses a policy with fewer than one attempt and does not run the task', async () => {
    const task = flaky(0);
    await expect(retry(task, policy({ attempts: 0 }))).rejects.toThrow('Attempts must be at least 1');
    expect(task).not.toHaveBeenCalled();
  });

  it('keeps two retries independent', async () => {
    const slow = flaky(2);
    const fast = flaky(1);
    const first = retry(slow, policy());
    const second = retry(fast, policy({ baseDelayMs: 50 }));
    await vi.advanceTimersByTimeAsync(50);
    await expect(second).resolves.toBe('ok');
    expect(slow).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(250);
    await expect(first).resolves.toBe('ok');
    expect(slow).toHaveBeenCalledTimes(3);
  });
});
