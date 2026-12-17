import type { Progress } from './progress.js';
import type { ProgressStorage } from './progress-store.js';

// Progress frozen at one moment: a teacher previews a student's course with it. It can only read.
// TODO: this storage pretends it can write and throws instead.
export function createSnapshotStorage(snapshot: Record<string, Progress>): ProgressStorage {
  const data = structuredClone(snapshot);
  return {
    async load(courseId) {
      const progress = data[courseId];
      return progress ? structuredClone(progress) : null;
    },
    async save() {
      throw new Error('Snapshot storage is read-only');
    },
    async clear() {
      throw new Error('Snapshot storage is read-only');
    },
  };
}
