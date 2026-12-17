import { describe, expect, it } from 'vitest';
import { actions } from '../../src/actions';
import { dashboardReducer, initialState } from '../../src/reducer';
import { createStore } from '../../src/store';
import type { DashboardAction, DashboardState } from '../../src/types';
import { course, deepFreeze } from './fixtures';

function loaded(...courses: ReturnType<typeof course>[]): DashboardState {
  return dashboardReducer(initialState, actions.coursesLoaded(courses));
}

describe('dashboardReducer', () => {
  it('starts empty and returns the same state for an unknown action', () => {
    expect(initialState).toEqual({ status: 'idle', error: null, courses: {}, order: [], filter: 'all' });
    const unknown = { type: 'somethingElse' } as unknown as DashboardAction;
    expect(dashboardReducer(initialState, unknown)).toBe(initialState);
  });

  it('action creators return plain objects with a type', () => {
    const list = [course('c1')];
    expect(actions.loadStarted()).toEqual({ type: 'loadStarted' });
    expect(actions.coursesLoaded(list)).toEqual({ type: 'coursesLoaded', courses: list });
    expect(actions.loadFailed('Server is down')).toEqual({ type: 'loadFailed', error: 'Server is down' });
    expect(actions.exerciseCompleted('c1', '2026-12-02T09:00:00.000Z')).toEqual({
      type: 'exerciseCompleted',
      courseId: 'c1',
      at: '2026-12-02T09:00:00.000Z',
    });
    expect(actions.coursePinned('c1', true)).toEqual({ type: 'coursePinned', courseId: 'c1', pinned: true });
    expect(actions.filterChanged('completed')).toEqual({ type: 'filterChanged', filter: 'completed' });
  });

  it('moves through loading, error and ready and keeps courses on a failed refresh', () => {
    let state = dashboardReducer(initialState, actions.loadStarted());
    expect(state).toMatchObject({ status: 'loading', error: null });
    state = dashboardReducer(state, actions.loadFailed('Server is down'));
    expect(state).toMatchObject({ status: 'error', error: 'Server is down' });
    state = dashboardReducer(state, actions.loadStarted());
    expect(state).toMatchObject({ status: 'loading', error: null });
    state = dashboardReducer(state, actions.coursesLoaded([course('c1')]));
    expect(state).toMatchObject({ status: 'ready', error: null, order: ['c1'] });
    state = dashboardReducer(state, actions.loadStarted());
    state = dashboardReducer(state, actions.loadFailed('Timeout'));
    expect(state.status).toBe('error');
    expect(state.order).toEqual(['c1']);
    expect(state.courses.c1?.title).toBe('Course c1');
  });

  it('coursesLoaded stores courses by id and keeps the server order without duplicates', () => {
    const state = loaded(course('c2'), course('c1'), course('c2', { title: 'Patterns' }));
    expect(state.order).toEqual(['c2', 'c1']);
    expect(Object.keys(state.courses).sort()).toEqual(['c1', 'c2']);
    expect(state.courses.c2?.title).toBe('Patterns');
    const reloaded = dashboardReducer(state, actions.coursesLoaded([course('c3')]));
    expect(reloaded.order).toEqual(['c3']);
    expect(reloaded.courses.c1).toBeUndefined();
  });

  it('exerciseCompleted adds one exercise and records the time, but never goes past the total', () => {
    const at = '2026-12-05T08:30:00.000Z';
    let state = loaded(course('c1', { completedExercises: 8 }));
    state = dashboardReducer(state, actions.exerciseCompleted('c1', at));
    expect(state.courses.c1).toMatchObject({ completedExercises: 9, lastActivityAt: at });
    state = dashboardReducer(state, actions.exerciseCompleted('c1', at));
    expect(state.courses.c1?.completedExercises).toBe(10);
    const done = state;
    expect(dashboardReducer(done, actions.exerciseCompleted('c1', '2026-12-06T08:30:00.000Z'))).toBe(done);
  });

  it('returns the same state for an unknown course, a repeated pin and the current filter', () => {
    const state = loaded(course('c1', { pinned: true }));
    expect(dashboardReducer(state, actions.exerciseCompleted('c9', '2026-12-05T08:30:00.000Z'))).toBe(state);
    expect(dashboardReducer(state, actions.coursePinned('c9', true))).toBe(state);
    expect(dashboardReducer(state, actions.coursePinned('c1', true))).toBe(state);
    expect(dashboardReducer(state, actions.filterChanged('all'))).toBe(state);
    const unpinned = dashboardReducer(state, actions.coursePinned('c1', false));
    expect(unpinned.courses.c1?.pinned).toBe(false);
    expect(dashboardReducer(unpinned, actions.filterChanged('completed')).filter).toBe('completed');
  });

  it('never mutates the previous state and copies only the changed course', () => {
    const before = deepFreeze(loaded(course('c1'), course('c2')));
    const after = dashboardReducer(before, actions.exerciseCompleted('c1', '2026-12-05T08:30:00.000Z'));
    expect(before.courses.c1?.completedExercises).toBe(3);
    expect(after).not.toBe(before);
    expect(after.courses).not.toBe(before.courses);
    expect(after.courses.c1).not.toBe(before.courses.c1);
    expect(after.courses.c2).toBe(before.courses.c2);
    expect(after.order).toBe(before.order);
    expect(() => dashboardReducer(before, actions.coursePinned('c2', true))).not.toThrow();
    expect(() => dashboardReducer(before, actions.loadFailed('Timeout'))).not.toThrow();
  });

  it('works inside a store: listeners hear only real changes', () => {
    const store = createStore(dashboardReducer, initialState);
    const seen: string[] = [];
    store.subscribe((state) => seen.push(state.status));
    store.dispatch(actions.loadStarted());
    store.dispatch(actions.coursesLoaded([course('c1')]));
    store.dispatch(actions.filterChanged('all'));
    store.dispatch(actions.exerciseCompleted('c9', '2026-12-05T08:30:00.000Z'));
    store.dispatch(actions.exerciseCompleted('c1', '2026-12-05T08:30:00.000Z'));
    expect(seen).toEqual(['loading', 'ready', 'ready']);
    expect(store.getState().courses.c1?.completedExercises).toBe(4);
  });
});
