import type { Progress, ProgressReader } from './progress-reader.js';

export interface KeyValueStorage {
  getItem(key: string): string | null;
}

// Progress saved in the browser: one JSON object under the "progress" key.
export function createLocalProgressReader(storage: KeyValueStorage): ProgressReader {
  const readAll = (): Record<string, Progress> => JSON.parse(storage.getItem('progress') ?? '{}');
  return {
    async load(courseId) {
      return readAll()[courseId] ?? null;
    },
    async listCourses() {
      return Object.keys(readAll()).sort();
    },
  };
}
