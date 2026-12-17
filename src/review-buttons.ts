import type { Submission } from './submission';
import type { ReviewEventType } from './review-types';

const labels: Record<ReviewEventType, string> = {
  submit: 'Submit',
  withdraw: 'Withdraw',
  startReview: 'Start review',
  requestChanges: 'Request changes',
  approve: 'Approve',
};

const order: ReviewEventType[] = ['submit', 'withdraw', 'startReview', 'requestChanges', 'approve'];

export function reviewButtons(submission: Submission): string[] {
  return order.filter((event) => submission.can(event)).map((event) => labels[event]);
}
