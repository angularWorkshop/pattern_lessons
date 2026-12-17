import type { Submission } from '../domain/submission';

export class ConcurrencyError extends Error {
  constructor(id: string) {
    super(`Submission ${id} was changed by someone else`);
    this.name = 'ConcurrencyError';
  }
}

/**
 * save() stores a submission only if its version matches the stored one (0 for a new submission)
 * and returns the stored copy with the version increased by one. Otherwise it throws ConcurrencyError.
 */
export interface SubmissionRepository {
  get(id: string): Promise<Submission | null>;
  save(submission: Submission): Promise<Submission>;
  findPending(): Promise<Submission[]>;
  findInReviewBy(mentorId: string): Promise<Submission[]>;
}
