import type { ExerciseListAction, ExerciseListState } from './exercise-list-types';

export const initialState: ExerciseListState = {
  status: 'idle',
  exercises: [],
  selectedId: null,
  filter: 'all',
  error: null,
};

// TODO: return the next state of the exercise list for every action.
// The old state must stay as it was; when nothing changes, return it as is.
export function exerciseListReducer(state: ExerciseListState, action: ExerciseListAction): ExerciseListState {
  void state;
  void action;
  throw new Error('Not implemented: exerciseListReducer');
}
