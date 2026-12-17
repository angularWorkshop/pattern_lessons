import { describe, expect, it } from 'vitest';
import { FakeReviewApi } from '../../src/fake-review-api';
import { createReviewStatusPanel } from '../../src/review-status-panel';
import type { Review } from '../../src/types';

const inReview: Review = { submissionId: 's1', state: 'in_review', comment: null, attempt: 1 };
const approved: Review = { submissionId: 's2', state: 'approved', comment: null, attempt: 2 };

describe('createReviewStatusPanel', () => {
  it('a new panel is idle and does not call the api', () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);

    expect(panel.state).toEqual({ status: 'idle' });
    expect(api.calls).toEqual([]);
  });

  it('load shows loading for the submission, then the review', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);

    const loading = panel.load('s1');
    expect(panel.state).toEqual({ status: 'loading', submissionId: 's1' });

    api.respond('s1', inReview);
    await loading;
    expect(panel.state).toEqual({ status: 'success', submissionId: 's1', review: inReview });
    expect(api.calls).toEqual(['s1']);
  });

  it('a failed load shows only the error message', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);

    const loading = panel.load('s1');
    api.fail('s1', 'Network down');
    await loading;

    expect(panel.state).toEqual({ status: 'error', submissionId: 's1', message: 'Network down' });
  });

  it('loading again after a failure drops the old error', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.fail('s1', 'Network down');
    await first;

    const second = panel.load('s1');
    expect(panel.state).toEqual({ status: 'loading', submissionId: 's1' });

    api.respond('s1', inReview);
    await second;
    expect(panel.state).toEqual({ status: 'success', submissionId: 's1', review: inReview });
  });

  it('loading another submission hides the previous review', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.respond('s1', inReview);
    await first;

    void panel.load('s2');

    expect(panel.state).toEqual({ status: 'loading', submissionId: 's2' });
  });

  it('a failure after a success drops the old review', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.respond('s1', inReview);
    await first;

    const second = panel.load('s2');
    api.fail('s2', 'Server error');
    await second;

    expect(panel.state).toEqual({ status: 'error', submissionId: 's2', message: 'Server error' });
  });

  it('a late answer to an older request does not replace the newer one', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    const second = panel.load('s2');

    api.respond('s2', approved);
    await second;
    api.respond('s1', inReview);
    await first;
    expect(panel.state).toEqual({ status: 'success', submissionId: 's2', review: approved });

    const third = panel.load('s1');
    const fourth = panel.load('s2');
    api.respond('s2', approved);
    await fourth;
    api.fail('s1', 'Timeout');
    await third;
    expect(panel.state).toEqual({ status: 'success', submissionId: 's2', review: approved });
  });

  it('an answer that arrives after reset is ignored', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');

    panel.reset();
    expect(panel.state).toEqual({ status: 'idle' });

    api.respond('s1', inReview);
    await first;
    expect(panel.state).toEqual({ status: 'idle' });

    const second = panel.load('s1');
    panel.reset();
    api.fail('s1', 'Network down');
    await second;
    expect(panel.state).toEqual({ status: 'idle' });
  });

  it('retry loads the failed submission again', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.fail('s1', 'Network down');
    await first;

    const retrying = panel.retry();
    expect(panel.state).toEqual({ status: 'loading', submissionId: 's1' });
    api.respond('s1', inReview);
    await retrying;

    expect(api.calls).toEqual(['s1', 's1']);
    expect(panel.state).toEqual({ status: 'success', submissionId: 's1', review: inReview });
  });

  it('retry does nothing unless the last load failed', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);

    await panel.retry();
    expect(api.calls).toEqual([]);

    const first = panel.load('s1');
    api.respond('s1', inReview);
    await first;
    await panel.retry();

    expect(api.calls).toEqual(['s1']);
    expect(panel.state).toEqual({ status: 'success', submissionId: 's1', review: inReview });
  });

  it('two panels do not share state', async () => {
    const api = new FakeReviewApi();
    const left = createReviewStatusPanel(api);
    const right = createReviewStatusPanel(api);

    const loading = left.load('s1');
    api.fail('s1', 'Network down');
    await loading;

    expect(right.state).toEqual({ status: 'idle' });
  });
});
