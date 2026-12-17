import { describe, expect, it, vi } from 'vitest';
import { createLazy } from '../../src/lazy';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('createLazy', () => {
  it('does not call load until get is called', () => {
    const load = vi.fn(async () => ({ name: 'dictionary' }));

    const lazy = createLazy(load);

    expect(load).not.toHaveBeenCalled();
    expect(lazy.loaded).toBe(false);
  });

  it('loads once and returns the same object on every get', async () => {
    const load = vi.fn(async () => ({ name: 'dictionary' }));
    const lazy = createLazy(load);

    const first = await lazy.get();
    const second = await lazy.get();

    expect(load).toHaveBeenCalledTimes(1);
    expect(first).toEqual({ name: 'dictionary' });
    expect(second).toBe(first);
  });

  it('two calls during loading share one load', async () => {
    const loading = deferred<{ name: string }>();
    const load = vi.fn(() => loading.promise);
    const lazy = createLazy(load);

    const first = lazy.get();
    const second = lazy.get();
    loading.resolve({ name: 'dictionary' });

    expect(load).toHaveBeenCalledTimes(1);
    expect(await second).toBe(await first);
  });

  it('loaded turns true only after the load has finished', async () => {
    const loading = deferred<string>();
    const lazy = createLazy(() => loading.promise);

    const value = lazy.get();
    expect(lazy.loaded).toBe(false);

    loading.resolve('ready');
    await value;
    expect(lazy.loaded).toBe(true);
  });

  it('a failed load is not remembered: the next get loads again', async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('Chunk failed to load'))
      .mockResolvedValueOnce('ready');
    const lazy = createLazy(load);

    await expect(lazy.get()).rejects.toThrow('Chunk failed to load');
    expect(lazy.loaded).toBe(false);

    await expect(lazy.get()).resolves.toBe('ready');
    expect(load).toHaveBeenCalledTimes(2);
    expect(lazy.loaded).toBe(true);
  });

  it('two lazy values do not share what they loaded', async () => {
    const first = createLazy(async () => ({ id: 1 }));
    const second = createLazy(async () => ({ id: 2 }));

    await first.get();

    expect(second.loaded).toBe(false);
    expect(await second.get()).toEqual({ id: 2 });
  });
});
