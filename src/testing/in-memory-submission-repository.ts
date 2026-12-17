import type { Submission } from '../domain/submission';
import type { SubmissionRepository } from '../application/submission-repository';

export interface InMemorySubmissionRepository extends SubmissionRepository {
  /** Every stored submission sorted by id, for checks in tests. */
  all(): Submission[];
}

// TODO: keep submissions in a Map. Follow the port contract from submission-repository.ts,
// and never hand out or keep an object the caller can change.
export function createInMemorySubmissionRepository(seed: Submission[] = []): InMemorySubmissionRepository {
  throw new Error(`Not implemented: createInMemorySubmissionRepository (${seed.length})`);
}
