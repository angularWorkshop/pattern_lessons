export type ReviewState = 'draft' | 'submitted' | 'in_review' | 'changes_requested' | 'approved';

export type ReviewEventType = 'submit' | 'withdraw' | 'startReview' | 'requestChanges' | 'approve';

export type ReviewEvent =
  | { type: 'submit' }
  | { type: 'withdraw' }
  | { type: 'startReview' }
  | { type: 'requestChanges'; comment: string }
  | { type: 'approve' };

export interface Transition {
  from: ReviewState;
  to: ReviewState;
  event: ReviewEventType;
  at: number;
}

export const MAX_ATTEMPTS = 3;
