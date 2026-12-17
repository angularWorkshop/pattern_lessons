import type { Progress } from './progress.js';
import type { ProgressStorage } from './progress-store.js';

// The storage the app uses while a student studies: reads and writes.
export function createMemoryStorage(initial: Progress[] = []): ProgressStorage {
  const data = new Map(initial.map((progress) => [progress.courseId, structuredClone(progress)]));
  return {
    async load(courseId) {
      const progress = data.get(courseId);
      return progress ? structuredClone(progress) : null;
    },
    async save(progress) {
      data.set(progress.courseId, structuredClone(progress));
    },
    async clear(courseId) {
      data.delete(courseId);
    },
  };
}
