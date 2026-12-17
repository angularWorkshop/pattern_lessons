import { expect } from 'vitest';
import { initialState } from '../src/exercise-list-reducer';
import type { Exercise, ExerciseListAction, ExerciseListState, Reducer } from '../src/exercise-list-types';

// One row of the transition table: from this state, after this action, the reducer gives expected.
// expected: 'same' means the reducer must return the very same state object (nothing changed).
export interface Transition {
  name: string;
  state: ExerciseListState;
  action: ExerciseListAction;
  expected: ExerciseListState | 'same';
}

export type ExerciseListReducer = Reducer<ExerciseListState, ExerciseListAction>;

export const sampleExercises: Exercise[] = [
  { id: 'e1', title: 'Subscribe', status: 'todo', attempts: 0 },
  { id: 'e2', title: 'Unsubscribe', status: 'in-progress', attempts: 2 },
  { id: 'e3', title: 'Leaks', status: 'done', attempts: 1 },
];

// A state to start a row from: the initial state with your changes on top.
export function makeState(changes: Partial<ExerciseListState> = {}): ExerciseListState {
  return { ...initialState, ...changes };
}

// Checks one row. It also makes sure the reducer did not change the state it got.
export function checkTransition(reducer: ExerciseListReducer, row: Transition): void {
  const before = structuredClone(row.state);
  const result = reducer(row.state, row.action);
  if (row.expected === 'same') expect(result).toBe(row.state);
  else expect(result).toEqual(row.expected);
  expect(row.state).toEqual(before);
}
