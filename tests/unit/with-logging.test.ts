import { describe, expect, it, vi } from 'vitest';
import { withLogging } from '../../src/with-logging';

function logger() {
  const lines: string[] = [];
  return {
    lines,
    info: vi.fn((message: string) => lines.push(`info ${message}`)),
    error: vi.fn((message: string) => lines.push(`error ${message}`)),
  };
}

describe('withLogging', () => {
  it('passes all arguments through and returns the same result', async () => {
    const add = vi.fn(async (a: number, b: number) => a + b);

    const logged = withLogging('add', add, logger());

    await expect(logged(2, 3)).resolves.toBe(5);
    expect(add).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledWith(2, 3);
  });

  it('logs the start before the call and the success after it', async () => {
    const log = logger();
    const fn = vi.fn(async () => {
      log.lines.push('fn runs');
      return 'ok';
    });

    await withLogging('loadCourse', fn, log)();

    expect(log.lines).toEqual(['info loadCourse started', 'fn runs', 'info loadCourse succeeded']);
  });

  it('logs the failure and rethrows the same error', async () => {
    const log = logger();
    const error = new Error('Network is down');

    const failing = withLogging('loadCourse', async () => Promise.reject(error), log);

    await expect(failing()).rejects.toBe(error);
    expect(log.lines).toEqual(['info loadCourse started', 'error loadCourse failed: Network is down']);
  });

  it('a thrown value that is not an Error is logged as text', async () => {
    const log = logger();

    const failing = withLogging('save', async () => Promise.reject('timeout'), log);

    await expect(failing()).rejects.toBe('timeout');
    expect(log.lines).toEqual(['info save started', 'error save failed: timeout']);
  });

  it('wrapping calls nothing, every call is logged on its own', async () => {
    const log = logger();
    const fn = vi.fn(async (id: string) => id);

    const logged = withLogging('get', fn, log);
    expect(fn).not.toHaveBeenCalled();
    expect(log.lines).toEqual([]);

    await logged('a');
    await logged('b');
    expect(log.info).toHaveBeenCalledTimes(4);
    expect(await fn('c')).toBe('c');
    expect(log.info).toHaveBeenCalledTimes(4);
  });
});
