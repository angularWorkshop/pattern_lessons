import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardApi } from '../../src/api';
import { createDashboardLoader } from '../../src/loader';
import { dashboardReducer, initialState } from '../../src/reducer';
import { createStore } from '../../src/store';
import type { CourseProgress, DashboardAction } from '../../src/types';
import { course } from './fixtures';

function setup(fetchCourses: (signal: AbortSignal) => Promise<CourseProgress[]>) {
  const store = createStore(dashboardReducer, initialState);
  const dispatched: DashboardAction['type'][] = [];
  const dispatch = store.dispatch;
  store.dispatch = (action) => {
    dispatched.push(action.type);
    dispatch(action);
  };
  const api: DashboardApi = {
    fetchCourses: vi.fn(fetchCourses),
    completeExercise: vi.fn(async () => {}),
    uncompleteExercise: vi.fn(async () => {}),
  };
  return { store, api, dispatched };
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

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createDashboardLoader', () => {
  it('dispatches loadStarted and then coursesLoaded with the server data', async () => {
    const { store, api, dispatched } = setup(async () => [course('c1')]);
    await createDashboardLoader(store, api).load();
    expect(dispatched).toEqual(['loadStarted', 'coursesLoaded']);
    expect(store.getState().status).toBe('ready');
    expect(api.fetchCourses).toHaveBeenCalledTimes(1);
    expect(vi.mocked(api.fetchCourses).mock.calls[0]?.[0]).toBeInstanceOf(AbortSignal);
  });

  it('retries after 1000 ms and then 2000 ms before giving up', async () => {
    const { store, api } = setup(async () => {
      throw new Error('Server is down');
    });
    vi.mocked(api.fetchCourses)
      .mockRejectedValueOnce(new Error('Server is down'))
      .mockRejectedValueOnce(new Error('Server is down'))
      .mockResolvedValueOnce([course('c1')]);
    const done = createDashboardLoader(store, api).load();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.fetchCourses).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(999);
    expect(api.fetchCourses).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(api.fetchCourses).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1999);
    expect(api.fetchCourses).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    await done;
    expect(api.fetchCourses).toHaveBeenCalledTimes(3);
    expect(store.getState().status).toBe('ready');
  });

  it('dispatches loadFailed with the last error after all attempts', async () => {
    let call = 0;
    const { store, api, dispatched } = setup(async () => {
      call += 1;
      throw new Error(`Attempt ${call} failed`);
    });
    const done = createDashboardLoader(store, api, { attempts: 2, delayMs: 50 }).load();
    await vi.advanceTimersByTimeAsync(50);
    await done;
    expect(api.fetchCourses).toHaveBeenCalledTimes(2);
    expect(dispatched).toEqual(['loadStarted', 'loadFailed']);
    expect(store.getState()).toMatchObject({ status: 'error', error: 'Attempt 2 failed' });
  });

  it('a new load aborts the previous request and ignores its late answer', async () => {
    const first = deferred<CourseProgress[]>();
    const second = deferred<CourseProgress[]>();
    const { store, api } = setup(async () => []);
    vi.mocked(api.fetchCourses).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const loader = createDashboardLoader(store, api);
    const one = loader.load();
    const two = loader.load();
    const firstSignal = vi.mocked(api.fetchCourses).mock.calls[0]?.[0];
    expect(firstSignal?.aborted).toBe(true);
    second.resolve([course('fresh')]);
    await two;
    first.resolve([course('stale')]);
    await one;
    expect(store.getState().order).toEqual(['fresh']);
  });

  it('an aborted request that fails is not retried and not reported', async () => {
    const first = deferred<CourseProgress[]>();
    const { store, api, dispatched } = setup(async () => [course('c2')]);
    vi.mocked(api.fetchCourses).mockReturnValueOnce(first.promise);
    const loader = createDashboardLoader(store, api);
    const one = loader.load();
    await loader.load();
    first.reject(new DOMException('The operation was aborted.', 'AbortError'));
    await one;
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.fetchCourses).toHaveBeenCalledTimes(2);
    expect(dispatched).toEqual(['loadStarted', 'loadStarted', 'coursesLoaded']);
    expect(store.getState().status).toBe('ready');
  });

  it('cancel during the pause stops further attempts and dispatches nothing more', async () => {
    const { store, api, dispatched } = setup(async () => {
      throw new Error('Server is down');
    });
    const loader = createDashboardLoader(store, api);
    const done = loader.load();
    await vi.advanceTimersByTimeAsync(500);
    loader.cancel();
    await vi.advanceTimersByTimeAsync(0);
    expect(vi.getTimerCount()).toBe(0);
    await done;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(api.fetchCourses).toHaveBeenCalledTimes(1);
    expect(vi.mocked(api.fetchCourses).mock.calls[0]?.[0].aborted).toBe(true);
    expect(dispatched).toEqual(['loadStarted']);
    expect(vi.getTimerCount()).toBe(0);
  });
});
