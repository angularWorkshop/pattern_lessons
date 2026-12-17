import type { ProgressEvent, ProgressState } from './progress-events';

export const initialProgress: ProgressState = { completed: [], lastOpened: null };

export function applyEvent(state: ProgressState, event: ProgressEvent): ProgressState {
  switch (event.type) {
    case 'ExerciseOpened':
      return { ...state, lastOpened: { exerciseId: event.exerciseId, at: event.at } };
    case 'ExerciseCompleted':
      if (state.completed.includes(event.exerciseId)) return state;
      return { ...state, completed: [...state.completed, event.exerciseId] };
    case 'CourseReset':
      return initialProgress;
    default:
      return state;
  }
}
