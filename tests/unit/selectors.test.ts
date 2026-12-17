import { describe, expect, it } from 'vitest';
import { actions } from '../../src/actions';
import { dashboardReducer, initialState } from '../../src/reducer';
import { selectCourse, selectTotals, selectVisibleCourses } from '../../src/selectors';
import type { DashboardState } from '../../src/types';
import { course } from './fixtures';

function dashboard(): DashboardState {
  return dashboardReducer(
    initialState,
    actions.coursesLoaded([
      course('c1', { lastActivityAt: '2026-12-01T10:00:00.000Z' }),
      course('c2', { completedExercises: 10, lastActivityAt: '2026-12-03T10:00:00.000Z' }),
      course('c3', { completedExercises: 0, lastActivityAt: '2026-12-04T10:00:00.000Z' }),
      course('c4', { pinned: true, lastActivityAt: '2026-11-20T10:00:00.000Z' }),
    ]),
  );
}

const ids = (state: DashboardState) => selectVisibleCourses(state).map((c) => c.id);

describe('selectors', () => {
  it('selectVisibleCourses puts pinned courses first, then the latest activity', () => {
    expect(ids(dashboard())).toEqual(['c4', 'c3', 'c2', 'c1']);
  });

  it('selectVisibleCourses applies the filter', () => {
    const state = dashboard();
    expect(ids(dashboardReducer(state, actions.filterChanged('completed')))).toEqual(['c2']);
    expect(ids(dashboardReducer(state, actions.filterChanged('in-progress')))).toEqual(['c4', 'c3', 'c1']);
  });

  it('selectVisibleCourses returns the same array while courses, order and filter stay the same', () => {
    const state = dashboard();
    const first = selectVisibleCourses(state);
    expect(selectVisibleCourses(state)).toBe(first);
    const refreshing = dashboardReducer(state, actions.loadStarted());
    expect(selectVisibleCourses(refreshing)).toBe(first);
    const changed = dashboardReducer(refreshing, actions.exerciseCompleted('c1', '2026-12-05T10:00:00.000Z'));
    const second = selectVisibleCourses(changed);
    expect(second).not.toBe(first);
    expect(second.map((c) => c.id)).toEqual(['c4', 'c1', 'c3', 'c2']);
  });

  it('selectCourse finds a course by id and selectTotals counts courses', () => {
    expect(selectCourse(dashboard(), 'c2')?.completedExercises).toBe(10);
    expect(selectCourse(dashboard(), 'c9')).toBeUndefined();
    expect(selectTotals(dashboard())).toEqual({ all: 4, inProgress: 3, completed: 1 });
    expect(selectTotals(initialState)).toEqual({ all: 0, inProgress: 0, completed: 0 });
  });
});
