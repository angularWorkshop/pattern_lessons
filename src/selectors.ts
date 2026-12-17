import type { AppState, CourseProgress, OutlineSection } from './app-state';
import type { Exercise } from './entities';

// TODO: derive what the lesson page shows from the normalized state.
// The selectors that build new objects should give the same object back while their inputs stay the same.

export function selectActiveExercise(state: AppState): Exercise | null {
  void state;
  throw new Error('Not implemented: selectActiveExercise');
}

export const selectCourseProgress = (state: AppState): CourseProgress => {
  void state;
  throw new Error('Not implemented: selectCourseProgress');
};

export const selectOutline = (state: AppState): OutlineSection[] => {
  void state;
  throw new Error('Not implemented: selectOutline');
};

export const selectNextExercise = (state: AppState): Exercise | null => {
  void state;
  throw new Error('Not implemented: selectNextExercise');
};
