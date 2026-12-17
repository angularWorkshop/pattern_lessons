import type { ReviewStatusState } from './review-status-state';
import type { ReviewApi } from './types';

export interface ReviewStatusPanel {
  readonly state: ReviewStatusState;
  load(submissionId: string): Promise<void>;
  retry(): Promise<void>;
  reset(): void;
}

export function createReviewStatusPanel(api: ReviewApi): ReviewStatusPanel {
  let state: ReviewStatusState = { status: 'idle' };
  let latest = 0;

  const load = async (submissionId: string): Promise<void> => {
    const request = ++latest;
    state = { status: 'loading', submissionId };
    try {
      const review = await api.getReview(submissionId);
      if (request === latest) state = { status: 'success', submissionId, review };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (request === latest) state = { status: 'error', submissionId, message };
    }
  };

  return {
    get state() {
      return state;
    },
    load,
    async retry() {
      if (state.status !== 'error') return;
      await load(state.submissionId);
    },
    reset() {
      latest++;
      state = { status: 'idle' };
    },
  };
}
