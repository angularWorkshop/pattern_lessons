import type { ReviewStatusState } from './review-status-state';
import { reviewLabels, type Review, type ReviewStatusView } from './types';

function reviewText(review: Review): string {
  const label = reviewLabels[review.state];
  return review.comment ? `${label}: ${review.comment}` : label;
}

export function reviewStatusView(state: ReviewStatusState): ReviewStatusView {
  switch (state.status) {
    case 'idle':
      return { spinner: false, error: null, retry: false, text: null };
    case 'loading':
      return { spinner: true, error: null, retry: false, text: null };
    case 'error':
      return { spinner: false, error: state.message, retry: true, text: null };
    case 'success':
      return { spinner: false, error: null, retry: false, text: reviewText(state.review) };
    default: {
      const unknown: never = state;
      throw new Error(`Unknown state: ${JSON.stringify(unknown)}`);
    }
  }
}
