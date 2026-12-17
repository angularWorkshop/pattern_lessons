import { describe, expect, it, vi } from 'vitest';
import type { CheckResult, CodeChecker } from '../../src/code-checker';
import { createLazyChecker } from '../../src/lazy-checker';
import { createRunPanel } from '../../src/run-panel';

function realChecker() {
  return {
    check: vi.fn(async (code: string): Promise<CheckResult> =>
      code.includes('return')
        ? { passed: 3, total: 3, failures: [] }
        : { passed: 1, total: 3, failures: ['sum(1, 2) should be 3', 'sum(0, 0) should be 0'] },
    ),
    format: vi.fn(async (code: string) => code.trim()),
  } satisfies CodeChecker;
}

function setup() {
  const real = realChecker();
  const load = vi.fn(async (): Promise<CodeChecker> => real);
  const checker = createLazyChecker(load);
  return { real, load, checker };
}

describe('createLazyChecker', () => {
  it('creating the proxy does not load the checker', () => {
    const { load, checker } = setup();

    expect(load).not.toHaveBeenCalled();
    expect(checker.loaded).toBe(false);
  });

  it('the first check loads the checker and returns its result unchanged', async () => {
    const { real, load, checker } = setup();

    const result = await checker.check('return a + b');

    expect(load).toHaveBeenCalledTimes(1);
    expect(real.check).toHaveBeenCalledWith('return a + b');
    expect(result).toBe(await real.check.mock.results[0]?.value);
    expect(checker.loaded).toBe(true);
  });

  it('check and format use one loaded checker', async () => {
    const { real, load, checker } = setup();

    await checker.check('return a + b');
    const formatted = await checker.format('  return a + b  ');
    await checker.check('a + b');

    expect(load).toHaveBeenCalledTimes(1);
    expect(formatted).toBe('return a + b');
    expect(real.check).toHaveBeenCalledTimes(2);
    expect(real.format).toHaveBeenCalledTimes(1);
  });

  it('a check and a format at the same time still load once', async () => {
    const { load, checker } = setup();

    await Promise.all([checker.check('return 1'), checker.format(' x ')]);

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('preload loads the checker without checking anything', async () => {
    const { real, load, checker } = setup();

    await checker.preload();
    await checker.preload();

    expect(load).toHaveBeenCalledTimes(1);
    expect(checker.loaded).toBe(true);
    expect(real.check).not.toHaveBeenCalled();
    expect(real.format).not.toHaveBeenCalled();

    await checker.check('return 1');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('an error of the real check comes through unchanged and does not reload', async () => {
    const { real, load, checker } = setup();
    const crash = new Error('Sandbox crashed');
    real.check.mockRejectedValueOnce(crash);

    await expect(checker.check('while (true) {}')).rejects.toBe(crash);
    await checker.check('return 1');

    expect(load).toHaveBeenCalledTimes(1);
  });

  it('a failed load rejects the call, and the next call loads again', async () => {
    const real = realChecker();
    const load = vi
      .fn<() => Promise<CodeChecker>>()
      .mockRejectedValueOnce(new Error('Chunk failed to load'))
      .mockResolvedValueOnce(real);
    const checker = createLazyChecker(load);

    await expect(checker.check('return 1')).rejects.toThrow('Chunk failed to load');
    expect(checker.loaded).toBe(false);

    await expect(checker.check('return 1')).resolves.toEqual({ passed: 3, total: 3, failures: [] });
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('the run panel takes the proxy and loads the checker only on the first run', async () => {
    const { load, checker } = setup();
    const panel = createRunPanel(checker);

    expect(load).not.toHaveBeenCalled();

    expect(await panel.run('a + b')).toBe('1 of 3 checks passed: sum(1, 2) should be 3; sum(0, 0) should be 0');
    expect(await panel.run('return a + b')).toBe('All 3 checks passed');
    expect(load).toHaveBeenCalledTimes(1);
  });
});
