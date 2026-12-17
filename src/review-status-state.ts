import type { Review } from './types';

// TODO: with these flags the status block sometimes shows a spinner, an error and an old review at once.
// Describe the state so that such combinations cannot be written at all.
export interface ReviewStatusState {
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  submissionId: string | null;
  message: string | null;
  review: Review | null;
}
