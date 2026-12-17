import { describe, expect, it } from 'vitest';
import { actions } from '../../src/actions';
import { dashboardReducer, initialState } from '../../src/reducer';
import { createStore } from '../../src/store';
import { toCourseCard, toDashboardView } from '../../src/view-model';
import { course } from './fixtures';

describe('toDashboardView', () => {
  it('shows loading, empty and error screens with their messages', () => {
    expect(toDashboardView(initialState)).toMatchObject({ status: 'loading', message: null, cards: [] });
    const loading = dashboardReducer(initialState, actions.loadStarted());
    expect(toDashboardView(loading).status).toBe('loading');
    const empty = dashboardReducer(loading, actions.coursesLoaded([]));
    expect(toDashboardView(empty)).toMatchObject({ status: 'empty', message: 'No courses yet' });
    const failed = dashboardReducer(loading, actions.loadFailed('Server is down'));
    expect(toDashboardView(failed)).toMatchObject({ status: 'error', message: 'Server is down' });
  });

  it('says that nothing matches the filter when courses exist but are hidden', () => {
    let state = dashboardReducer(initialState, actions.coursesLoaded([course('c1')]));
    state = dashboardReducer(state, actions.filterChanged('completed'));
    expect(toDashboardView(state)).toMatchObject({
      status: 'empty',
      message: 'No courses match the filter',
      cards: [],
    });
  });

  it('turns a course into a card with percent, progress text and badge', () => {
    expect(toCourseCard(course('c1', { title: 'Patterns', completedExercises: 1, totalExercises: 3 }))).toEqual({
      id: 'c1',
      title: 'Patterns',
      percent: 33,
      progress: '1 / 3 exercises',
      badge: 'In progress',
      pinned: false,
    });
    expect(toCourseCard(course('c2', { completedExercises: 0 }))).toMatchObject({ percent: 0, badge: 'Not started' });
    expect(toCourseCard(course('c3', { completedExercises: 2, totalExercises: 3, pinned: true }))).toMatchObject({
      percent: 67,
      badge: 'In progress',
      pinned: true,
    });
    expect(toCourseCard(course('c4', { completedExercises: 10 }))).toMatchObject({ percent: 100, badge: 'Completed' });
  });

  it('builds the summary and the filter tabs with counts', () => {
    let state = dashboardReducer(
      initialState,
      actions.coursesLoaded([course('c1'), course('c2', { completedExercises: 10 }), course('c3')]),
    );
    state = dashboardReducer(state, actions.filterChanged('in-progress'));
    const view = toDashboardView(state);
    expect(view.summary).toBe('1 of 3 courses completed');
    expect(view.filters).toEqual([
      { value: 'all', label: 'All', count: 3, active: false },
      { value: 'in-progress', label: 'In progress', count: 2, active: true },
      { value: 'completed', label: 'Completed', count: 1, active: false },
    ]);
    expect(view.status).toBe('ready');
    expect(view.cards.map((c) => c.id)).toEqual(['c1', 'c3']);
  });

  it('follows a whole dashboard session through the store', () => {
    const store = createStore(dashboardReducer, initialState);
    store.dispatch(actions.loadStarted());
    store.dispatch(
      actions.coursesLoaded([
        course('c1', { completedExercises: 9, lastActivityAt: '2026-12-01T10:00:00.000Z' }),
        course('c2', { lastActivityAt: '2026-12-02T10:00:00.000Z' }),
      ]),
    );
    store.dispatch(actions.exerciseCompleted('c1', '2026-12-05T10:00:00.000Z'));
    store.dispatch(actions.coursePinned('c2', true));
    store.dispatch(actions.loadStarted());
    const view = toDashboardView(store.getState());
    expect(view.status).toBe('ready');
    expect(view.summary).toBe('1 of 2 courses completed');
    expect(view.cards.map((c) => `${c.id} ${c.badge}`)).toEqual(['c2 In progress', 'c1 Completed']);
  });
});
