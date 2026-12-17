import type { Enrollment, EnrollmentStore } from '../ports';

export function createInMemoryEnrollmentStore(initial: Enrollment[] = []): EnrollmentStore {
  const items = initial.map((e) => ({ ...e }));
  return {
    async has(studentId, courseId) {
      return items.some((e) => e.studentId === studentId && e.courseId === courseId);
    },
    async add(enrollment) {
      items.push({ ...enrollment });
    },
    async listFor(studentId) {
      return items.filter((e) => e.studentId === studentId).map((e) => ({ ...e }));
    },
  };
}
