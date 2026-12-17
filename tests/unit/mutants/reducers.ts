import { exerciseListReducer } from '../../../src/exercise-list-reducer';
import type { ExerciseListReducer } from '../../transition';

// Broken versions of exerciseListReducer. Each has one real bug; your table must catch every one.

export const doneDowngradedByFailedAttempt: ExerciseListReducer = (state, action) => {
  const next = exerciseListReducer(state, action);
  if (action.type !== 'exercise/attempted' || action.passed || next === state) return next;
  return {
    ...next,
    exercises: next.exercises.map((e) => (e.id === action.id ? { ...e, status: 'in-progress' } : e)),
  };
};

export const selectionResetOnReload: ExerciseListReducer = (state, action) => {
  const next = exerciseListReducer(state, action);
  return action.type === 'load/succeeded' ? { ...next, selectedId: action.exercises[0]?.id ?? null } : next;
};

export const attemptAllowedWhileLoading: ExerciseListReducer = (state, action) => {
  if (action.type !== 'exercise/attempted' || state.status === 'ready') return exerciseListReducer(state, action);
  const next = exerciseListReducer({ ...state, status: 'ready' }, action);
  return { ...next, status: state.status };
};

export const loadingKeepsOldError: ExerciseListReducer = (state, action) => {
  const next = exerciseListReducer(state, action);
  return action.type === 'load/started' ? { ...next, error: state.error } : next;
};

export const failedLoadClearsList: ExerciseListReducer = (state, action) => {
  const next = exerciseListReducer(state, action);
  return action.type === 'load/failed' ? { ...next, exercises: [] } : next;
};
