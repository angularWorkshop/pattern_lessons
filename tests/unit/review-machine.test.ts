import { describe, expect, it } from 'vitest';
import { allowedEvents, nextState } from '../../src/review-machine';
import type { ReviewEventType, ReviewState } from '../../src/review-types';

describe('nextState', () => {
  it('goes from a draft to an approved submission', () => {
    expect(nextState('draft', 'submit')).toBe('submitted');
    expect(nextState('submitted', 'startReview')).toBe('in_review');
    expect(nextState('in_review', 'approve')).toBe('approved');
  });

  it('sends a submission back for changes and takes it again', () => {
    expect(nextState('in_review', 'requestChanges')).toBe('changes_requested');
    expect(nextState('changes_requested', 'submit')).toBe('submitted');
    expect(nextState('submitted', 'withdraw')).toBe('draft');
  });

  it('rejects a transition that is not in the table, naming the event and the state', () => {
    expect(() => nextState('draft', 'approve')).toThrow('Cannot approve a submission in draft');
    expect(() => nextState('submitted', 'submit')).toThrow('Cannot submit a submission in submitted');
    expect(() => nextState('in_review', 'withdraw')).toThrow('Cannot withdraw a submission in in_review');
  });

  it('nothing leaves the approved state', () => {
    const events: ReviewEventType[] = ['submit', 'withdraw', 'startReview', 'requestChanges', 'approve'];

    for (const event of events) {
      expect(() => nextState('approved', event)).toThrow(`Cannot ${event} a submission in approved`);
    }
  });

  it('lists the allowed events of every state', () => {
    const states: ReviewState[] = ['draft', 'submitted', 'in_review', 'changes_requested', 'approved'];

    expect(states.map((state) => allowedEvents(state).sort())).toEqual([
      ['submit'],
      ['startReview', 'withdraw'],
      ['approve', 'requestChanges'],
      ['submit'],
      [],
    ]);
  });
});
