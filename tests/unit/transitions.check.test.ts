import { describe, expect, it } from 'vitest';
import { exerciseListReducer } from '../../src/exercise-list-reducer';
import type { ExerciseListAction } from '../../src/exercise-list-types';
import { transitions } from '../student/transitions';
import { checkTransition, type ExerciseListReducer } from '../transition';
import {
  attemptAllowedWhileLoading,
  doneDowngradedByFailedAttempt,
  failedLoadClearsList,
  loadingKeepsOldError,
  selectionResetOnReload,
} from './mutants/reducers';

function failingRows(reducer: ExerciseListReducer): string[] {
  return transitions
    .filter((row) => {
      try {
        checkTransition(reducer, row);
        return false;
      } catch {
        return true;
      }
    })
    .map((row) => row.name);
}

const allTypes: ExerciseListAction['type'][] = [
  'load/started',
  'load/succeeded',
  'load/failed',
  'exercise/selected',
  'exercise/attempted',
  'filter/changed',
];

describe('your table in tests/student/transitions.ts', () => {
  it('has at least 10 rows, each with its own name', () => {
    expect(transitions.length).toBeGreaterThanOrEqual(10);
    const names = transitions.map((row) => row.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('passes on the real reducer', () => {
    expect(transitions.length).toBeGreaterThan(0);
    expect(failingRows(exerciseListReducer)).toEqual([]);
  });

  it('has a row for every action type', () => {
    const covered = new Set(transitions.map((row) => row.action.type));
    expect(allTypes.filter((type) => !covered.has(type))).toEqual([]);
  });

  it('has a "same" row for every action that can be refused', () => {
    const refused = new Set(transitions.filter((row) => row.expected === 'same').map((row) => row.action.type));
    expect(['exercise/selected', 'exercise/attempted', 'filter/changed'].filter((type) => !refused.has(type as ExerciseListAction['type']))).toEqual([]);
  });

  it('catches the reducer that turns a done exercise back after a failed attempt', () => {
    expect(failingRows(doneDowngradedByFailedAttempt)).not.toEqual([]);
  });

  it('catches the reducer that resets the selection on every reload', () => {
    expect(failingRows(selectionResetOnReload)).not.toEqual([]);
  });

  it('catches the reducer that counts attempts while the list is not ready', () => {
    expect(failingRows(attemptAllowedWhileLoading)).not.toEqual([]);
  });

  it('catches the reducer that keeps the old error when loading starts again', () => {
    expect(failingRows(loadingKeepsOldError)).not.toEqual([]);
  });

  it('catches the reducer that throws the list away when loading fails', () => {
    expect(failingRows(failedLoadClearsList)).not.toEqual([]);
  });
});
