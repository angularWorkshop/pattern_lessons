import type { Submission } from '../domain/submission';
import { ConcurrencyError, type SubmissionRepository } from '../application/submission-repository';

export interface InMemorySubmissionRepository extends SubmissionRepository {
  all(): Submission[];
}

const copy = (submission: Submission): Submission => ({ ...submission });

const byQueueOrder = (a: Submission, b: Submission) =>
  a.submittedAt === b.submittedAt ? a.id.localeCompare(b.id) : a.submittedAt.localeCompare(b.submittedAt);

export function createInMemorySubmissionRepository(seed: Submission[] = []): InMemorySubmissionRepository {
  const rows = new Map<string, Submission>();
  for (const submission of seed) rows.set(submission.id, copy(submission));

  return {
    async get(id) {
      const row = rows.get(id);
      return row ? copy(row) : null;
    },
    async save(submission) {
      const storedVersion = rows.get(submission.id)?.version ?? 0;
      if (submission.version !== storedVersion) throw new ConcurrencyError(submission.id);
      const stored = { ...submission, version: storedVersion + 1 };
      rows.set(stored.id, stored);
      return copy(stored);
    },
    async findPending() {
      return [...rows.values()].filter((s) => s.status === 'pending').sort(byQueueOrder).map(copy);
    },
    async findInReviewBy(mentorId) {
      return [...rows.values()]
        .filter((s) => s.status === 'in-review' && s.mentorId === mentorId)
        .sort(byQueueOrder)
        .map(copy);
    },
    all() {
      return [...rows.values()].sort((a, b) => a.id.localeCompare(b.id)).map(copy);
    },
  };
}
