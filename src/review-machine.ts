import type { ReviewEventType, ReviewState } from './review-types';

export const transitions: Record<ReviewState, Partial<Record<ReviewEventType, ReviewState>>> = {
  draft: { submit: 'submitted' },
  submitted: { withdraw: 'draft', startReview: 'in_review' },
  in_review: { requestChanges: 'changes_requested', approve: 'approved' },
  changes_requested: { submit: 'submitted' },
  approved: {},
};

export function nextState(state: ReviewState, event: ReviewEventType): ReviewState {
  const next = transitions[state][event];
  if (next === undefined) throw new Error(`Cannot ${event} a submission in ${state}`);
  return next;
}

export function allowedEvents(state: ReviewState): ReviewEventType[] {
  return Object.keys(transitions[state]) as ReviewEventType[];
}
