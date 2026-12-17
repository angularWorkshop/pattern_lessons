import type { Enrollment, EnrollmentStore } from '../ports';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEY = 'enrollments';

export function createStorageEnrollmentStore(storage: KeyValueStorage): EnrollmentStore {
  function read(): Enrollment[] {
    const raw = storage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Enrollment[]) : [];
  }
  return {
    async has(studentId, courseId) {
      return read().some((e) => e.studentId === studentId && e.courseId === courseId);
    },
    async add(enrollment) {
      storage.setItem(KEY, JSON.stringify([...read(), enrollment]));
    },
    async listFor(studentId) {
      return read().filter((e) => e.studentId === studentId);
    },
  };
}
