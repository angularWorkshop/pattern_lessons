// The review states from the previous lesson (T20/E01).
export type ReviewState = 'draft' | 'submitted' | 'in_review' | 'changes_requested' | 'approved';

export interface Review {
  submissionId: string;
  state: ReviewState;
  comment: string | null;
  attempt: number;
}

export interface ReviewApi {
  getReview(submissionId: string): Promise<Review>;
}

// What the status block on the student's exercise page draws.
export interface ReviewStatusView {
  spinner: boolean;
  error: string | null;
  retry: boolean;
  text: string | null;
}

export const reviewLabels: Record<ReviewState, string> = {
  draft: 'Draft',
  submitted: 'Waiting for review',
  in_review: 'In review',
  changes_requested: 'Changes requested',
  approved: 'Approved',
};
