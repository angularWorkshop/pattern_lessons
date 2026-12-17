import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsError } from '../../src/analytics';
import type { SdkCallback } from '../../src/analytics-sdk';
import { promisify } from '../../src/promisify';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('promisify', () => {
  it('the promise resolves with the result the callback gets', async () => {
    const lookup = (id: string, done: SdkCallback<number>) => done(null, id.length);

    await expect(promisify(lookup)('lesson-1')).resolves.toBe(8);
  });

  it('the arguments reach the function in order and the callback goes last', async () => {
    const fn = vi.fn((a: string, b: number, done: SdkCallback<string>) => done(null, `${a}:${b}`));

    await expect(promisify(fn)('x', 2)).resolves.toBe('x:2');
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.calls[0]?.slice(0, 2)).toEqual(['x', 2]);
    expect(fn.mock.calls[0]?.[2]).toBeTypeOf('function');
  });

  it('an SDK error rejects with an AnalyticsError that keeps the code', async () => {
    const send = (done: SdkCallback<void>) => done({ code: 'QUOTA_EXCEEDED', message: 'Too many events' });

    const error = await promisify(send)().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(AnalyticsError);
    expect(error).toMatchObject({ code: 'QUOTA_EXCEEDED', message: 'QUOTA_EXCEEDED: Too many events' });
  });

  it('a callback that comes later settles the promise only then', async () => {
    const slow = (done: SdkCallback<string>) => setTimeout(() => done(null, 'late'), 100);
    const settled = vi.fn();

    promisify(slow)().then(settled);
    await vi.advanceTimersByTimeAsync(99);
    expect(settled).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(settled).toHaveBeenCalledWith('late');
  });

  it('a second call of the callback changes nothing', async () => {
    const twice = (done: SdkCallback<string>) => {
      done(null, 'first');
      done({ code: 'RETRY', message: 'Sent again' });
      done(null, 'second');
    };

    await expect(promisify(twice)()).resolves.toBe('first');
  });

  it('a synchronous throw becomes a rejected promise', async () => {
    const broken = (_event: string, _done: SdkCallback<void>) => {
      throw new Error('Event name is empty');
    };

    const call = promisify(broken);
    let result: Promise<void> | undefined;
    expect(() => {
      result = call('');
    }).not.toThrow();
    await expect(result).rejects.toThrow('Event name is empty');
  });

  it('nothing runs until the promisified function is called, each call runs again', async () => {
    const fn = vi.fn((done: SdkCallback<number>) => done(null, fn.mock.calls.length));

    const call = promisify(fn);
    expect(fn).not.toHaveBeenCalled();

    await expect(call()).resolves.toBe(1);
    await expect(call()).resolves.toBe(2);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
