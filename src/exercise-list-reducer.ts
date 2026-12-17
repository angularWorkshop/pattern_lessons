import type { Exercise, ExerciseListAction, ExerciseListState } from './exercise-list-types';

export const initialState: ExerciseListState = {
  status: 'idle',
  exercises: [],
  selectedId: null,
  filter: 'all',
  error: null,
};

function attempt(exercise: Exercise, passed: boolean): Exercise {
  const status = passed || exercise.status === 'done' ? 'done' : 'in-progress';
  return { ...exercise, status, attempts: exercise.attempts + 1 };
}

export function exerciseListReducer(state: ExerciseListState, action: ExerciseListAction): ExerciseListState {
  switch (action.type) {
    case 'load/started':
      return { ...state, status: 'loading', error: null };
    case 'load/succeeded': {
      const keep = action.exercises.some((e) => e.id === state.selectedId);
      return {
        ...state,
        status: 'ready',
        exercises: action.exercises,
        selectedId: keep ? state.selectedId : (action.exercises[0]?.id ?? null),
      };
    }
    case 'load/failed':
      return { ...state, status: 'error', error: action.error };
    case 'exercise/selected':
      if (state.status !== 'ready' || !state.exercises.some((e) => e.id === action.id)) return state;
      return { ...state, selectedId: action.id };
    case 'exercise/attempted':
      if (state.status !== 'ready' || !state.exercises.some((e) => e.id === action.id)) return state;
      return {
        ...state,
        exercises: state.exercises.map((e) => (e.id === action.id ? attempt(e, action.passed) : e)),
      };
    case 'filter/changed':
      return action.filter === state.filter ? state : { ...state, filter: action.filter };
    default:
      return state;
  }
}
