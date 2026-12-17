import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CanceledError, TimeoutError } from '../../src/errors';
import { withTimeout } from '../../src/timeout';

// A task that finishes when the test says so and remembers the signal it got.
function pending<T>() {
  let finish!: (value: T) => void;
  let fail!: (error: unknown) => void;
  const seen: AbortSignal[] = [];
  const task = vi.fn((signal: AbortSignal) => {
    seen.push(signal);
    return new Promise<T>((resolve, reject) => {
      finish = resolve;
      fail = reject;
    });
  });
  return { task, seen, finish: (v: T) => finish(v), fail: (e: unknown) => fail(e) };
}

describe('withTimeout', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the result of a task that finishes in time and leaves no timer behind', async () => {
    const t = pending<string>();

    const done = withTimeout(t.task, 1000);
    t.finish('course');

    await expect(done).resolves.toBe('course');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('rejects with TimeoutError at the limit, not a millisecond earlier', async () => {
    const t = pending<string>();
    const done = withTimeout(t.task, 1000);
    const outcome = vi.fn();
    done.then(outcome, outcome);

    await vi.advanceTimersByTimeAsync(999);
    expect(outcome).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    await expect(done).rejects.toThrow('Request timed out after 1000 ms');
    await expect(done).rejects.toBeInstanceOf(TimeoutError);
  });

  it('aborts the signal it gave to the task when the time is up', async () => {
    const t = pending<string>();
    const done = withTimeout(t.task, 500);
    done.catch(() => {});

    const signal = t.seen[0];
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(500);

    expect(signal?.aborted).toBe(true);
    expect(signal?.reason).toBeInstanceOf(TimeoutError);
  });

  it('times out even if the task ignores the signal', async () => {
    const task = vi.fn(() => new Promise<string>(() => {}));
    const done = withTimeout(task, 300);
    const caught = done.catch((error: unknown) => error);

    await vi.advanceTimersByTimeAsync(300);

    expect(await caught).toBeInstanceOf(TimeoutError);
  });

  it('rejects with CanceledError and aborts the task when the caller cancels', async () => {
    const t = pending<string>();
    const caller = new AbortController();
    const done = withTimeout(t.task, 1000, caller.signal);
    const caught = done.catch((error: unknown) => error);

    caller.abort();

    const error = await caught;
    expect(error).toBeInstanceOf(CanceledError);
    expect((error as Error).message).toBe('Request was canceled');
    expect(t.seen[0]?.aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not start the task when the caller has already canceled', async () => {
    const t = pending<string>();
    const caller = new AbortController();
    caller.abort();

    await expect(withTimeout(t.task, 1000, caller.signal)).rejects.toBeInstanceOf(CanceledError);
    expect(t.task).not.toHaveBeenCalled();
  });

  it('passes the error of the task on as is and clears the timer', async () => {
    const t = pending<string>();
    const failure = new Error('Course not found');

    const done = withTimeout(t.task, 1000);
    t.fail(failure);

    await expect(done).rejects.toBe(failure);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops listening to the caller signal once the task is done', async () => {
    const t = pending<string>();
    const caller = new AbortController();
    const remove = vi.spyOn(caller.signal, 'removeEventListener');

    const done = withTimeout(t.task, 1000, caller.signal);
    t.finish('course');
    await done;
    caller.abort();

    expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
    expect(t.seen[0]?.aborted).toBe(false);
  });
});
