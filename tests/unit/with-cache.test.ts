import { describe, expect, it, vi } from 'vitest';
import { withCache } from '../../src/with-cache';

function manualClock(start = 0) {
  const clock = { time: start, now: () => clock.time };
  return clock;
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('withCache', () => {
  it('a repeated call with the same arguments does not call the function again', async () => {
    const load = vi.fn(async (id: string) => ({ id }));
    const cached = withCache(load, 1000, manualClock());

    const first = await cached('a');
    const second = await cached('a');

    expect(second).toBe(first);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith('a');
  });

  it('different arguments are different entries', async () => {
    const load = vi.fn(async (query: string, page: number) => `${query}:${page}`);
    const cached = withCache(load, 1000, manualClock());

    expect(await cached('ts', 1)).toBe('ts:1');
    expect(await cached('ts', 2)).toBe('ts:2');
    expect(await cached('js', 1)).toBe('js:1');
    await cached('ts', 1);
    await cached('ts', 2);

    expect(load).toHaveBeenCalledTimes(3);
  });

  it('two calls at the same time share one request', async () => {
    const request = deferred<string>();
    const load = vi.fn((_id: string) => request.promise);
    const cached = withCache(load, 1000, manualClock());

    const first = cached('a');
    const second = cached('a');
    request.resolve('course a');

    expect(await Promise.all([first, second])).toEqual(['course a', 'course a']);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('a failed request is not cached, the next call asks again', async () => {
    const load = vi
      .fn<(id: string) => Promise<string>>()
      .mockRejectedValueOnce(new Error('Network is down'))
      .mockResolvedValueOnce('course a');
    const cached = withCache(load, 1000, manualClock());

    await expect(cached('a')).rejects.toThrow('Network is down');
    expect(await cached('a')).toBe('course a');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('callers waiting for the same failed request all get the error', async () => {
    const request = deferred<string>();
    const load = vi.fn((_id: string) => request.promise);
    const cached = withCache(load, 1000, manualClock());

    const first = cached('a');
    const second = cached('a');
    request.reject(new Error('Server error'));

    await expect(first).rejects.toThrow('Server error');
    await expect(second).rejects.toThrow('Server error');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('an entry lives for ttlMs and then is loaded again', async () => {
    const clock = manualClock(5000);
    const load = vi.fn(async (id: string) => `${id}@${clock.time}`);
    const cached = withCache(load, 1000, clock);

    expect(await cached('a')).toBe('a@5000');
    clock.time = 5999;
    expect(await cached('a')).toBe('a@5000');
    clock.time = 6000;
    expect(await cached('a')).toBe('a@6000');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('invalidate forgets one entry, clear forgets all', async () => {
    const load = vi.fn(async (id: string) => id);
    const cached = withCache(load, 1000, manualClock());
    await cached('a');
    await cached('b');

    cached.invalidate('a');
    await cached('a');
    await cached('b');
    expect(load).toHaveBeenCalledTimes(3);

    cached.clear();
    await cached('a');
    await cached('b');
    expect(load).toHaveBeenCalledTimes(5);
  });

  it('two cached wrappers keep separate entries', async () => {
    const load = vi.fn(async (id: string) => id);
    const clock = manualClock();
    const first = withCache(load, 1000, clock);
    const second = withCache(load, 1000, clock);

    await first('a');
    await second('a');

    expect(load).toHaveBeenCalledTimes(2);
  });
});
