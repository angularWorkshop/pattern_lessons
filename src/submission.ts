import { allowedEvents, nextState } from './review-machine';
import { MAX_ATTEMPTS, type ReviewEvent, type ReviewEventType, type ReviewState, type Transition } from './review-types';

export interface Submission {
  readonly state: ReviewState;
  readonly attempt: number;
  readonly lastComment: string | null;
  send(event: ReviewEvent): void;
  can(event: ReviewEventType): boolean;
  history(): Transition[];
}

export function createSubmission(now: () => number): Submission {
  let state: ReviewState = 'draft';
  let attempt = 1;
  let lastComment: string | null = null;
  const log: Transition[] = [];

  const outOfAttempts = (event: ReviewEventType) =>
    state === 'changes_requested' && event === 'submit' && attempt >= MAX_ATTEMPTS;

  return {
    get state() {
      return state;
    },
    get attempt() {
      return attempt;
    },
    get lastComment() {
      return lastComment;
    },
    send(event) {
      const to = nextState(state, event.type);
      if (outOfAttempts(event.type)) throw new Error('No attempts left');
      if (event.type === 'requestChanges') {
        const comment = event.comment.trim();
        if (comment === '') throw new Error('A comment is required');
        lastComment = comment;
      }
      if (state === 'changes_requested' && event.type === 'submit') attempt += 1;
      log.push({ from: state, to, event: event.type, at: now() });
      state = to;
    },
    can(event) {
      return allowedEvents(state).includes(event) && !outOfAttempts(event);
    },
    history() {
      return log.map((entry) => ({ ...entry }));
    },
  };
}
