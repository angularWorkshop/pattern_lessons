import type { SubmissionRepository } from '../src/application/submission-repository';
import type { Submission } from '../src/domain/submission';

/** Creates a repository that already holds the given submissions. */
export type RepositoryFactory = (seed: Submission[]) => SubmissionRepository;

export function submission(fields: Partial<Submission> & { id: string }): Submission {
  return {
    learnerId: 'learner-1',
    exerciseId: 'ex-1',
    submittedAt: '2026-12-10T09:00:00.000Z',
    status: 'pending',
    mentorId: null,
    comment: null,
    version: 1,
    ...fields,
  };
}
