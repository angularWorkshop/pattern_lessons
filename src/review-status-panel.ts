import type { ReviewStatusState } from './review-status-state';
import type { ReviewApi } from './types';

export interface ReviewStatusPanel {
  readonly state: ReviewStatusState;
  load(submissionId: string): Promise<void>;
  retry(): Promise<void>;
  reset(): void;
}

// TODO: the panel works on the first load and goes wrong later: after a failure, a second load or a reset.
// Find the bugs and fix them.
export function createReviewStatusPanel(api: ReviewApi): ReviewStatusPanel {
  let state: ReviewStatusState = {
    isLoading: false,
    isError: false,
    isSuccess: false,
    submissionId: null,
    message: null,
    review: null,
  };

  const load = async (submissionId: string): Promise<void> => {
    state = { ...state, isLoading: true, submissionId };
    try {
      const review = await api.getReview(submissionId);
      state = { ...state, isLoading: false, isSuccess: true, review };
    } catch (error) {
      state = { ...state, isError: true, message: String(error) };
    }
  };

  return {
    get state() {
      return state;
    },
    load,
    async retry() {
      if (!state.isError || state.submissionId === null) return;
      await load(state.submissionId);
    },
    reset() {
      state = { ...state, isLoading: false, isError: false, isSuccess: false };
    },
  };
}
