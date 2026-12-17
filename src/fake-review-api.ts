import type { Review, ReviewApi } from './types';

interface PendingRequest {
  submissionId: string;
  resolve: (review: Review) => void;
  reject: (error: Error) => void;
}

// A review API for tests: every request waits until the test answers it with respond() or fail().
export class FakeReviewApi implements ReviewApi {
  readonly calls: string[] = [];
  private pending: PendingRequest[] = [];

  getReview(submissionId: string): Promise<Review> {
    this.calls.push(submissionId);
    return new Promise((resolve, reject) => {
      this.pending.push({ submissionId, resolve, reject });
    });
  }

  respond(submissionId: string, review: Review): void {
    this.take(submissionId).resolve(review);
  }

  fail(submissionId: string, message: string): void {
    this.take(submissionId).reject(new Error(message));
  }

  private take(submissionId: string): PendingRequest {
    const index = this.pending.findIndex((request) => request.submissionId === submissionId);
    if (index === -1) throw new Error(`No pending request for ${submissionId}`);
    const [request] = this.pending.splice(index, 1);
    return request!;
  }
}
