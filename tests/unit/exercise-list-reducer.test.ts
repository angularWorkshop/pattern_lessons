import { describe, expect, it } from 'vitest';
import { exerciseListReducer, initialState } from '../../src/exercise-list-reducer';
import type { Exercise, ExerciseListAction, ExerciseListState } from '../../src/exercise-list-types';

const exercises: Exercise[] = [
  { id: 'e1', title: 'Subscribe', status: 'todo', attempts: 0 },
  { id: 'e2', title: 'Unsubscribe', status: 'in-progress', attempts: 2 },
  { id: 'e3', title: 'Leaks', status: 'done', attempts: 1 },
];

function ready(changes: Partial<ExerciseListState> = {}): ExerciseListState {
  return { ...initialState, status: 'ready', exercises, selectedId: 'e1', ...changes };
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

describe('exerciseListReducer', () => {
  it('starts idle with an empty list', () => {
    expect(initialState).toEqual({ status: 'idle', exercises: [], selectedId: null, filter: 'all', error: null });
  });

  it('goes to loading and clears the previous error', () => {
    const failed = { ...initialState, status: 'error' as const, error: 'Network error' };

    expect(exerciseListReducer(failed, { type: 'load/started' })).toEqual({
      ...initialState,
      status: 'loading',
      error: null,
    });
  });

  it('stores loaded exercises and selects the first one', () => {
    const loading = { ...initialState, status: 'loading' as const };

    expect(exerciseListReducer(loading, { type: 'load/succeeded', exercises })).toEqual({
      ...initialState,
      status: 'ready',
      exercises,
      selectedId: 'e1',
    });
    expect(exerciseListReducer(loading, { type: 'load/succeeded', exercises: [] }).selectedId).toBeNull();
  });

  it('keeps the selection after a reload when the exercise is still there', () => {
    const state = ready({ selectedId: 'e3', status: 'loading' });

    expect(exerciseListReducer(state, { type: 'load/succeeded', exercises }).selectedId).toBe('e3');
    expect(exerciseListReducer(state, { type: 'load/succeeded', exercises: exercises.slice(0, 2) }).selectedId).toBe('e1');
  });

  it('keeps the list on a failed load and stores the error', () => {
    const next = exerciseListReducer(ready({ status: 'loading' }), { type: 'load/failed', error: 'Timeout' });

    expect(next).toEqual(ready({ status: 'error', error: 'Timeout' }));
  });

  it('selects an existing exercise', () => {
    expect(exerciseListReducer(ready(), { type: 'exercise/selected', id: 'e2' }).selectedId).toBe('e2');
  });

  it('counts an attempt: passed means done, failed means in progress', () => {
    const passed = exerciseListReducer(ready(), { type: 'exercise/attempted', id: 'e1', passed: true });
    const failed = exerciseListReducer(ready(), { type: 'exercise/attempted', id: 'e1', passed: false });

    expect(passed.exercises[0]).toEqual({ id: 'e1', title: 'Subscribe', status: 'done', attempts: 1 });
    expect(failed.exercises[0]).toEqual({ id: 'e1', title: 'Subscribe', status: 'in-progress', attempts: 1 });
  });

  it('keeps a done exercise done after a failed attempt', () => {
    const next = exerciseListReducer(ready(), { type: 'exercise/attempted', id: 'e3', passed: false });

    expect(next.exercises[2]).toEqual({ id: 'e3', title: 'Leaks', status: 'done', attempts: 2 });
  });

  it('changes the filter', () => {
    expect(exerciseListReducer(ready(), { type: 'filter/changed', filter: 'todo' }).filter).toBe('todo');
  });

  it('returns the same state object when nothing changes', () => {
    const state = ready();
    const nothing: ExerciseListAction[] = [
      { type: 'exercise/selected', id: 'missing' },
      { type: 'exercise/attempted', id: 'missing', passed: true },
      { type: 'filter/changed', filter: 'all' },
    ];

    for (const action of nothing) expect(exerciseListReducer(state, action)).toBe(state);
    expect(exerciseListReducer(state, { type: 'unknown' } as unknown as ExerciseListAction)).toBe(state);
  });

  it('ignores selection and attempts until the list is ready', () => {
    const loading = ready({ status: 'loading' });

    expect(exerciseListReducer(loading, { type: 'exercise/selected', id: 'e2' })).toBe(loading);
    expect(exerciseListReducer(loading, { type: 'exercise/attempted', id: 'e1', passed: true })).toBe(loading);
  });

  it('never changes the old state and keeps untouched exercises as the same objects', () => {
    const state = deepFreeze(ready());

    const next = exerciseListReducer(state, { type: 'exercise/attempted', id: 'e2', passed: true });

    expect(next).not.toBe(state);
    expect(next.exercises).not.toBe(state.exercises);
    expect(next.exercises[0]).toBe(state.exercises[0]);
    expect(next.exercises[2]).toBe(state.exercises[2]);
    expect(state.exercises[1]?.status).toBe('in-progress');
  });
});
