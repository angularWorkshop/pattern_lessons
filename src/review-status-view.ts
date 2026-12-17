import type { ReviewStatusState } from './review-status-state';
import { reviewLabels, type Review, type ReviewStatusView } from './types';

function reviewText(review: Review): string {
  const label = reviewLabels[review.state];
  return review.comment ? `${label}: ${review.comment}` : label;
}

// TODO: the status block draws whatever the flags say, even when they contradict each other.
export function reviewStatusView(state: ReviewStatusState): ReviewStatusView {
  return {
    spinner: state.isLoading,
    error: state.isError ? state.message : null,
    retry: state.isError,
    text: state.review ? reviewText(state.review) : null,
  };
}
