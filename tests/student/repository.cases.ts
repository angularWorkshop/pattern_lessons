import type { RepositoryFactory } from '../contract';
import type { StudentCase } from '../student-case';

// TODO: contract checks for any SubmissionRepository. Each check gets create(seed),
// builds a repository with that data and checks one rule of the port contract with expect.
export const cases: StudentCase<RepositoryFactory>[] = [];
