import { describe, expect, it, vi } from 'vitest';
import { actions } from '../../src/actions';
import type { DashboardApi } from '../../src/api';
import { createProgressSync } from '../../src/progress-sync';
import { dashboardReducer, initialState } from '../../src/reducer';
import { createStore } from '../../src/store';
import { course } from './fixtures';

const BEFORE = '2026-12-01T10:00:00.000Z';
const NOW = '2026-12-05T10:00:00.000Z';

function setup() {
  const store = createStore(dashboardReducer, initialState);
  store.dispatch(
    actions.coursesLoaded([
      course('c1', { completedExercises: 3, lastActivityAt: BEFORE }),
      course('c2', { completedExercises: 10 }),
    ]),
  );
  const api: DashboardApi = {
    fetchCourses: vi.fn(async () => []),
    completeExercise: vi.fn(async () => {}),
    uncompleteExercise: vi.fn(async () => {}),
  };
  const c1 = () => store.getState().courses.c1;
  return { store, api, c1, sync: createProgressSync(store, api) };
}

function deferred() {
  let resolve!: () => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('exerciseReverted in the reducer', () => {
  it('takes one exercise back and restores the previous activity time', () => {
    const { store, c1 } = setup();
    const before = store.getState();
    store.dispatch(actions.exerciseReverted('c1', '2026-11-01T00:00:00.000Z'));
    expect(c1()).toMatchObject({ completedExercises: 2, lastActivityAt: '2026-11-01T00:00:00.000Z' });
    expect(before.courses.c1?.completedExercises).toBe(3);
  });

  it('returns the same state for an unknown course or a course with nothing completed', () => {
    const state = dashboardReducer(initialState, actions.coursesLoaded([course('c0', { completedExercises: 0 })]));
    expect(dashboardReducer(state, actions.exerciseReverted('c0', BEFORE))).toBe(state);
    expect(dashboardReducer(state, actions.exerciseReverted('c9', BEFORE))).toBe(state);
  });
});

describe('createProgressSync', () => {
  it('updates the dashboard before the server answers and resolves true on success', async () => {
    const { api, c1, sync } = setup();
    const server = deferred();
    vi.mocked(api.completeExercise).mockReturnValueOnce(server.promise);
    const result = sync.complete('c1', NOW);
    expect(c1()).toMatchObject({ completedExercises: 4, lastActivityAt: NOW });
    expect(api.completeExercise).toHaveBeenCalledWith('c1');
    server.resolve();
    await expect(result).resolves.toBe(true);
    expect(c1()?.completedExercises).toBe(4);
    expect(sync.canUndo()).toBe(true);
  });

  it('rolls back when the server fails and resolves false', async () => {
    const { api, c1, sync } = setup();
    vi.mocked(api.completeExercise).mockRejectedValueOnce(new Error('Server is down'));
    await expect(sync.complete('c1', NOW)).resolves.toBe(false);
    expect(c1()).toMatchObject({ completedExercises: 3, lastActivityAt: BEFORE });
    expect(sync.canUndo()).toBe(false);
    await expect(sync.undo()).resolves.toBe(false);
  });

  it('a failed request rolls back only its own exercise', async () => {
    const { api, c1, sync } = setup();
    const first = deferred();
    vi.mocked(api.completeExercise).mockReturnValueOnce(first.promise);
    const one = sync.complete('c1', NOW);
    await sync.complete('c1', '2026-12-05T10:05:00.000Z');
    expect(c1()?.completedExercises).toBe(5);
    first.reject(new Error('Server is down'));
    await one;
    expect(c1()?.completedExercises).toBe(4);
  });

  it('does nothing for an unknown or already completed course', async () => {
    const { store, api, sync } = setup();
    const before = store.getState();
    await expect(sync.complete('c9', NOW)).resolves.toBe(false);
    await expect(sync.complete('c2', NOW)).resolves.toBe(false);
    expect(api.completeExercise).not.toHaveBeenCalled();
    expect(store.getState()).toBe(before);
  });

  it('undo takes back the last completed exercise, newest first', async () => {
    const { store, api, c1, sync } = setup();
    store.dispatch(actions.coursesLoaded([...Object.values(store.getState().courses), course('c3', { completedExercises: 0 })]));
    await sync.complete('c1', NOW);
    await sync.complete('c3', NOW);
    await expect(sync.undo()).resolves.toBe(true);
    expect(api.uncompleteExercise).toHaveBeenNthCalledWith(1, 'c3');
    expect(store.getState().courses.c3?.completedExercises).toBe(0);
    expect(c1()?.completedExercises).toBe(4);
    await expect(sync.undo()).resolves.toBe(true);
    expect(api.uncompleteExercise).toHaveBeenNthCalledWith(2, 'c1');
    expect(c1()).toMatchObject({ completedExercises: 3, lastActivityAt: BEFORE });
    expect(sync.canUndo()).toBe(false);
    await expect(sync.undo()).resolves.toBe(false);
    expect(api.uncompleteExercise).toHaveBeenCalledTimes(2);
  });

  it('undo is shown at once and put back if the server refuses it', async () => {
    const { api, c1, sync } = setup();
    await sync.complete('c1', NOW);
    const server = deferred();
    vi.mocked(api.uncompleteExercise).mockReturnValueOnce(server.promise);
    const undo = sync.undo();
    expect(c1()?.completedExercises).toBe(3);
    server.reject(new Error('Server is down'));
    await expect(undo).resolves.toBe(false);
    expect(c1()).toMatchObject({ completedExercises: 4, lastActivityAt: NOW });
    expect(sync.canUndo()).toBe(true);
    await expect(sync.undo()).resolves.toBe(true);
    expect(c1()?.completedExercises).toBe(3);
  });
});
