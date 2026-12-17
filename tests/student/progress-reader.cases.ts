import type { Progress, ReaderFactory } from '../../src/progress-reader.js';
import type { StudentCase } from '../student-case.js';

const ts: Progress = { courseId: 'ts', doneLessonIds: ['l1', 'l2'] };
const vue: Progress = { courseId: 'vue', doneLessonIds: [] };

export const cases: StudentCase<ReaderFactory>[] = [
  {
    name: 'load returns the stored progress',
    run: async (createReader) => {
      expect(await createReader([ts, vue]).load('ts')).toEqual(ts);
    },
  },
  {
    name: 'load returns null for an unknown course',
    run: async (createReader) => {
      expect(await createReader([ts]).load('react')).toBeNull();
    },
  },
  {
    name: 'changing a loaded progress does not change the next load',
    run: async (createReader) => {
      const reader = createReader([ts]);
      const first = await reader.load('ts');
      first!.doneLessonIds.push('l3');
      expect(await reader.load('ts')).toEqual(ts);
    },
  },
  {
    name: 'listCourses returns course ids in alphabetical order',
    run: async (createReader) => {
      expect(await createReader([vue, ts]).listCourses()).toEqual(['ts', 'vue']);
    },
  },
  {
    name: 'an empty reader lists no courses',
    run: async (createReader) => {
      expect(await createReader([]).listCourses()).toEqual([]);
    },
  },
];
