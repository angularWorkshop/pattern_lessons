import type { Progress, ReaderFactory } from '../../../src/progress-reader.js';

// Broken readers. Each breaks the contract in one place; your checks must catch every one.

const storeOf = (seed: Progress[]) => new Map(seed.map((progress) => [progress.courseId, structuredClone(progress)]));

export const undefinedForUnknownCourse: ReaderFactory = (seed) => {
  const store = storeOf(seed);
  return {
    load: async (courseId) => (store.has(courseId) ? structuredClone(store.get(courseId)!) : (undefined as unknown as null)),
    listCourses: async () => [...store.keys()].sort(),
  };
};

export const throwsForUnknownCourse: ReaderFactory = (seed) => {
  const store = storeOf(seed);
  return {
    load: async (courseId) => {
      const progress = store.get(courseId);
      if (!progress) throw new Error(`Course not found: ${courseId}`);
      return structuredClone(progress);
    },
    listCourses: async () => [...store.keys()].sort(),
  };
};

export const sharesStoredObject: ReaderFactory = (seed) => {
  const store = storeOf(seed);
  return {
    load: async (courseId) => store.get(courseId) ?? null,
    listCourses: async () => [...store.keys()].sort(),
  };
};

export const unsortedCourseList: ReaderFactory = (seed) => {
  const store = storeOf(seed);
  return {
    load: async (courseId) => structuredClone(store.get(courseId) ?? null),
    listCourses: async () => [...store.keys()],
  };
};
