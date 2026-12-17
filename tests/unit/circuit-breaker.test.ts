import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CircuitBreaker } from '../../src/circuit-breaker';
import { CircuitOpenError, HttpError } from '../../src/errors';

const options = { failureThreshold: 3, resetTimeoutMs: 10_000 };
const down = () => Promise.reject(new Error('Service unavailable'));
const up = () => Promise.resolve('ok');

async function failTimes(breaker: CircuitBreaker, times: number) {
  for (let i = 0; i < times; i += 1) {
    await breaker.call(down).catch(() => {});
  }
}

describe('CircuitBreaker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts closed and returns what the task returns', async () => {
    const breaker = new CircuitBreaker(options);

    await expect(breaker.call(up)).resolves.toBe('ok');
    expect(breaker.state).toBe('closed');
  });

  it('passes errors on as is and stays closed below the threshold', async () => {
    const breaker = new CircuitBreaker(options);
    const failure = new Error('Service unavailable');

    await expect(breaker.call(() => Promise.reject(failure))).rejects.toBe(failure);
    await failTimes(breaker, 1);

    expect(breaker.state).toBe('closed');
  });

  it('opens after the threshold of failures in a row', async () => {
    const breaker = new CircuitBreaker(options);

    await failTimes(breaker, 3);

    expect(breaker.state).toBe('open');
  });

  it('counts only failures in a row: a success starts the count again', async () => {
    const breaker = new CircuitBreaker(options);

    await failTimes(breaker, 2);
    await breaker.call(up);
    await failTimes(breaker, 2);

    expect(breaker.state).toBe('closed');
  });

  it('refuses calls while open without running the task', async () => {
    const breaker = new CircuitBreaker(options);
    await failTimes(breaker, 3);
    const task = vi.fn(up);

    await expect(breaker.call(task)).rejects.toThrow('Circuit is open');
    await expect(breaker.call(task)).rejects.toBeInstanceOf(CircuitOpenError);
    expect(task).not.toHaveBeenCalled();
  });

  it('becomes half-open when the reset timeout has passed, not a millisecond earlier', async () => {
    const breaker = new CircuitBreaker(options);
    await failTimes(breaker, 3);

    vi.advanceTimersByTime(9_999);
    expect(breaker.state).toBe('open');

    vi.advanceTimersByTime(1);
    expect(breaker.state).toBe('half-open');
  });

  it('closes again when the trial call succeeds', async () => {
    const breaker = new CircuitBreaker(options);
    await failTimes(breaker, 3);
    vi.advanceTimersByTime(10_000);
    const task = vi.fn(up);

    await expect(breaker.call(task)).resolves.toBe('ok');

    expect(task).toHaveBeenCalledTimes(1);
    expect(breaker.state).toBe('closed');
    await failTimes(breaker, 2);
    expect(breaker.state).toBe('closed');
  });

  it('opens for another full timeout when the trial call fails', async () => {
    const breaker = new CircuitBreaker(options);
    await failTimes(breaker, 3);
    vi.advanceTimersByTime(10_000);

    await failTimes(breaker, 1);
    expect(breaker.state).toBe('open');

    vi.advanceTimersByTime(9_999);
    expect(breaker.state).toBe('open');
    vi.advanceTimersByTime(1);
    expect(breaker.state).toBe('half-open');
  });

  it('lets only one trial call through while half-open', async () => {
    const breaker = new CircuitBreaker(options);
    await failTimes(breaker, 3);
    vi.advanceTimersByTime(10_000);
    let finish!: () => void;
    const slow = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const other = vi.fn(up);

    const trial = breaker.call(slow);
    await expect(breaker.call(other)).rejects.toBeInstanceOf(CircuitOpenError);
    finish();
    await trial;

    expect(other).not.toHaveBeenCalled();
    expect(breaker.state).toBe('closed');
  });

  it('does not count errors that isFailure rejects', async () => {
    const breaker = new CircuitBreaker({
      ...options,
      isFailure: (error) => !(error instanceof HttpError && error.status === 400),
    });
    const badRequest = () => Promise.reject(new HttpError(400));

    for (let i = 0; i < 5; i += 1) {
      await expect(breaker.call(badRequest)).rejects.toBeInstanceOf(HttpError);
    }

    expect(breaker.state).toBe('closed');
  });

  it('keeps two breakers apart', async () => {
    const first = new CircuitBreaker(options);
    const second = new CircuitBreaker(options);

    await failTimes(first, 3);

    expect(first.state).toBe('open');
    expect(second.state).toBe('closed');
    await expect(second.call(up)).resolves.toBe('ok');
  });
});
