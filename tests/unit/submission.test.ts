import { describe, expect, it } from 'vitest';
import { reviewButtons } from '../../src/review-buttons';
import { createSubmission } from '../../src/submission';

function clock() {
  let time = 100;
  return () => (time += 10);
}

describe('createSubmission', () => {
  it('starts as a draft on the first attempt and records every transition with its time', () => {
    const submission = createSubmission(clock());

    expect(submission.state).toBe('draft');
    expect(submission.attempt).toBe(1);

    submission.send({ type: 'submit' });
    submission.send({ type: 'startReview' });

    expect(submission.state).toBe('in_review');
    expect(submission.history()).toEqual([
      { from: 'draft', to: 'submitted', event: 'submit', at: 110 },
      { from: 'submitted', to: 'in_review', event: 'startReview', at: 120 },
    ]);
  });

  it('a forbidden event throws and changes nothing', () => {
    const submission = createSubmission(clock());

    expect(() => submission.send({ type: 'approve' })).toThrow('Cannot approve a submission in draft');
    expect(submission.state).toBe('draft');
    expect(submission.history()).toEqual([]);
  });

  it('asking for changes needs a comment', () => {
    const submission = createSubmission(clock());
    submission.send({ type: 'submit' });
    submission.send({ type: 'startReview' });

    expect(() => submission.send({ type: 'requestChanges', comment: '   ' })).toThrow('A comment is required');
    expect(submission.state).toBe('in_review');
    expect(submission.lastComment).toBeNull();

    submission.send({ type: 'requestChanges', comment: '  Handle an empty list  ' });
    expect(submission.state).toBe('changes_requested');
    expect(submission.lastComment).toBe('Handle an empty list');
  });

  it('every resubmission is a new attempt, and there are three attempts', () => {
    const submission = createSubmission(clock());
    const reviewRound = () => {
      submission.send({ type: 'submit' });
      submission.send({ type: 'startReview' });
      submission.send({ type: 'requestChanges', comment: 'Not yet' });
    };

    reviewRound();
    expect(submission.attempt).toBe(1);
    reviewRound();
    expect(submission.attempt).toBe(2);
    reviewRound();
    expect(submission.attempt).toBe(3);

    expect(submission.can('submit')).toBe(false);
    expect(() => submission.send({ type: 'submit' })).toThrow('No attempts left');
    expect(submission.state).toBe('changes_requested');
    expect(submission.attempt).toBe(3);
  });

  it('withdrawing to a draft does not use an attempt', () => {
    const submission = createSubmission(clock());

    submission.send({ type: 'submit' });
    submission.send({ type: 'withdraw' });
    submission.send({ type: 'submit' });

    expect(submission.state).toBe('submitted');
    expect(submission.attempt).toBe(1);
  });

  it('can tells which events are allowed right now', () => {
    const submission = createSubmission(clock());

    expect(submission.can('submit')).toBe(true);
    expect(submission.can('approve')).toBe(false);

    submission.send({ type: 'submit' });
    expect(submission.can('submit')).toBe(false);
    expect(submission.can('startReview')).toBe(true);
  });

  it('history is a copy, and two submissions do not share state', () => {
    const first = createSubmission(clock());
    const second = createSubmission(clock());

    first.send({ type: 'submit' });
    first.history().pop();

    expect(first.history()).toHaveLength(1);
    expect(second.state).toBe('draft');
    expect(second.history()).toEqual([]);
  });

  it('the review screen shows buttons only for allowed events', () => {
    const submission = createSubmission(clock());
    expect(reviewButtons(submission)).toEqual(['Submit']);

    submission.send({ type: 'submit' });
    expect(reviewButtons(submission)).toEqual(['Withdraw', 'Start review']);

    submission.send({ type: 'startReview' });
    submission.send({ type: 'approve' });
    expect(reviewButtons(submission)).toEqual([]);
  });
});
