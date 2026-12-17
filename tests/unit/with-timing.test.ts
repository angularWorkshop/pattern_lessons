import { afterEach, describe, expect, it, vi } from 'vitest';
import { openCoursePage, type Course, type LoadCourse } from '../../src/course-page';
import { instrumentLoadCourse } from '../../src/instrument';
import { withTiming } from '../../src/with-timing';

afterEach(() => {
  vi.useRealTimers();
});

const realClock = { now: () => Date.now() };

function wait<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

describe('withTiming', () => {
  it('reports how long a successful call took and returns its result', async () => {
    const times = [1000, 1120];
    const clock = { now: vi.fn(() => times.shift() ?? 0) };
    const report = vi.fn();

    const timed = withTiming('search', async (query: string) => [query], clock, report);

    await expect(timed('ts')).resolves.toEqual(['ts']);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith('search', 120, true);
  });

  it('reports a failed call and rethrows the same error', async () => {
    const times = [500, 530];
    const report = vi.fn();
    const error = new Error('Search is down');

    const timed = withTiming('search', async () => Promise.reject(error), { now: () => times.shift() ?? 0 }, report);

    await expect(timed()).rejects.toBe(error);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith('search', 30, false);
  });

  it('measures the time of the whole async call', async () => {
    vi.useFakeTimers();
    const report = vi.fn();
    const timed = withTiming('slow', () => wait(300, 'done'), realClock, report);

    const result = timed();
    await vi.advanceTimersByTimeAsync(300);

    expect(await result).toBe('done');
    expect(report).toHaveBeenCalledWith('slow', 300, true);
  });

  it('two calls at the same time are measured separately', async () => {
    vi.useFakeTimers();
    const report = vi.fn();
    const timed = withTiming('load', (ms: number) => wait(ms, ms), realClock, report);

    const slow = timed(500);
    await vi.advanceTimersByTimeAsync(100);
    const fast = timed(50);
    await vi.advanceTimersByTimeAsync(400);
    await Promise.all([slow, fast]);

    expect(report).toHaveBeenNthCalledWith(1, 'load', 50, true);
    expect(report).toHaveBeenNthCalledWith(2, 'load', 500, true);
  });
});

describe('instrumentLoadCourse', () => {
  const course: Course = { id: 'patterns', title: 'Design Patterns', lessons: 94 };

  function deps() {
    const events: string[] = [];
    return {
      events,
      logger: {
        info: (message: string) => events.push(`info ${message}`),
        error: (message: string) => events.push(`error ${message}`),
      },
      clock: realClock,
      report: (name: string, ms: number, ok: boolean) => events.push(`timing ${name} ${ms} ${ok}`),
    };
  }

  it('the decorated function goes where LoadCourse is expected and keeps its result', async () => {
    vi.useFakeTimers();
    const d = deps();
    const load = vi.fn<LoadCourse>(() => wait(250, course));

    const page = openCoursePage(instrumentLoadCourse(load, d), 'patterns');
    await vi.advanceTimersByTimeAsync(250);

    expect(await page).toBe('Design Patterns (94 lessons)');
    expect(load).toHaveBeenCalledWith('patterns', 'en');
    expect(d.events).toEqual(['info loadCourse started', 'info loadCourse succeeded', 'timing loadCourse 250 true']);
  });

  it('a failure is logged, timed and passed to the page', async () => {
    vi.useFakeTimers();
    const d = deps();
    const error = new Error('Course not found');
    const load: LoadCourse = async () => {
      await wait(40, null);
      throw error;
    };

    const page = openCoursePage(instrumentLoadCourse(load, d), 'x').catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(40);

    expect(await page).toBe(error);
    expect(d.events).toEqual([
      'info loadCourse started',
      'error loadCourse failed: Course not found',
      'timing loadCourse 40 false',
    ]);
  });
});
