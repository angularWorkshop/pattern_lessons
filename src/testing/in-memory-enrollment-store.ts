import type { Enrollment, EnrollmentStore } from '../ports';

// TODO: an EnrollmentStore that keeps enrollments in memory, for tests.
export function createInMemoryEnrollmentStore(initial: Enrollment[] = []): EnrollmentStore {
  throw new Error(`Not implemented: createInMemoryEnrollmentStore (${initial.length})`);
}
