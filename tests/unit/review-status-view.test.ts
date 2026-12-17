import { describe, expect, it } from 'vitest';
import { FakeReviewApi } from '../../src/fake-review-api';
import { createReviewStatusPanel } from '../../src/review-status-panel';
import { reviewStatusView } from '../../src/review-status-view';
import type { Review } from '../../src/types';

const approved: Review = { submissionId: 's1', state: 'approved', comment: null, attempt: 1 };
const changes: Review = { submissionId: 's2', state: 'changes_requested', comment: 'Handle an empty list', attempt: 1 };

describe('reviewStatusView', () => {
  it('an idle panel shows nothing', () => {
    const panel = createReviewStatusPanel(new FakeReviewApi());

    expect(reviewStatusView(panel.state)).toEqual({ spinner: false, error: null, retry: false, text: null });
  });

  it('while loading again after a failure only the spinner is shown', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.fail('s1', 'Network down');
    await first;

    void panel.load('s1');

    expect(reviewStatusView(panel.state)).toEqual({ spinner: true, error: null, retry: false, text: null });
  });

  it('an error shows the message and the retry button without the old review', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.respond('s1', approved);
    await first;

    const second = panel.load('s2');
    api.fail('s2', 'Network down');
    await second;

    expect(reviewStatusView(panel.state)).toEqual({
      spinner: false,
      error: 'Network down',
      retry: true,
      text: null,
    });
  });

  it('a loaded review shows its label, with the comment when there is one', async () => {
    const api = new FakeReviewApi();
    const panel = createReviewStatusPanel(api);
    const first = panel.load('s1');
    api.respond('s1', approved);
    await first;
    expect(reviewStatusView(panel.state)).toEqual({ spinner: false, error: null, retry: false, text: 'Approved' });

    const second = panel.load('s2');
    api.respond('s2', changes);
    await second;
    expect(reviewStatusView(panel.state)).toEqual({
      spinner: false,
      error: null,
      retry: false,
      text: 'Changes requested: Handle an empty list',
    });
  });
});
