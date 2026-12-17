import { expectTypeOf } from 'vitest';
import type { ReviewStatusState } from '../../src/review-status-state';
import type { Review } from '../../src/types';

declare const review: Review;

export const idle: ReviewStatusState = { status: 'idle' };
export const loading: ReviewStatusState = { status: 'loading', submissionId: 's1' };
export const failed: ReviewStatusState = { status: 'error', submissionId: 's1', message: 'Network down' };
export const loaded: ReviewStatusState = { status: 'success', submissionId: 's1', review };

// @ts-expect-error loading has no review yet
export const loadingWithReview: ReviewStatusState = { status: 'loading', submissionId: 's1', review };

// @ts-expect-error an error has no review
export const errorWithReview: ReviewStatusState = { status: 'error', submissionId: 's1', message: 'Oops', review };

// @ts-expect-error an error needs its message
export const errorWithoutMessage: ReviewStatusState = { status: 'error', submissionId: 's1' };

// @ts-expect-error success has no error message
export const successWithMessage: ReviewStatusState = { status: 'success', submissionId: 's1', review, message: 'Oops' };

export function narrow(state: ReviewStatusState): void {
  if (state.status === 'success') expectTypeOf(state.review).toEqualTypeOf<Review>();
  if (state.status === 'error') expectTypeOf(state.message).toEqualTypeOf<string>();
}
