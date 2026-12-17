import type { ReviewEventType, ReviewState } from './review-types';

// TODO: describe which event moves a submission from each state, and nothing else.
export const transitions: Record<ReviewState, Partial<Record<ReviewEventType, ReviewState>>> = {
  draft: {},
  submitted: {},
  in_review: {},
  changes_requested: {},
  approved: {},
};

// TODO: the next state, or an error for an event that is not allowed in this state.
export function nextState(state: ReviewState, event: ReviewEventType): ReviewState {
  throw new Error('Not implemented: nextState');
}

export function allowedEvents(state: ReviewState): ReviewEventType[] {
  throw new Error('Not implemented: allowedEvents');
}
