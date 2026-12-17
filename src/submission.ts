import type { ReviewEvent, ReviewEventType, ReviewState, Transition } from './review-types';

export interface Submission {
  readonly state: ReviewState;
  readonly attempt: number;
  readonly lastComment: string | null;
  send(event: ReviewEvent): void;
  can(event: ReviewEventType): boolean;
  history(): Transition[];
}

// TODO: a submission that moves only by the transition table and remembers how it moved.
export function createSubmission(now: () => number): Submission {
  throw new Error('Not implemented: createSubmission');
}
