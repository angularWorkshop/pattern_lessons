import type { ProgressEvent, ProgressState } from './progress-events';

export const initialProgress: ProgressState = { completed: [], lastOpened: null };

// TODO: return the state after one event. Do not change the state you got.
export function applyEvent(state: ProgressState, event: ProgressEvent): ProgressState {
  void state;
  void event;
  throw new Error('Not implemented: applyEvent');
}
