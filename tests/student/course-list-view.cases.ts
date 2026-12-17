import { expect } from 'vitest';
import type { courseListView } from '../../src/course-list-view';
import type { CourseListProps } from '../../src/courses';
import type { StudentCase } from '../student-case';

const courses = [
  { id: 'ts', title: 'TypeScript' },
  { id: 'patterns', title: 'Design Patterns' },
];

const props = (changes: Partial<CourseListProps> = {}): CourseListProps => ({
  courses,
  progressByCourse: {},
  query: '',
  failed: false,
  ...changes,
});

export const cases: StudentCase<typeof courseListView>[] = [
  {
    name: 'progress labels: none, partial and complete',
    run: (view) => {
      const items = view(props({ progressByCourse: { patterns: 100 } })).items;
      expect(items.map((item) => item.progressLabel)).toEqual(['Not started', 'Completed']);
      expect(view(props({ progressByCourse: { ts: 40 } })).items[0]?.progressLabel).toBe('40% done');
    },
  },
  {
    name: 'search ignores letter case and surrounding spaces',
    run: (view) => {
      expect(view(props({ query: ' DESIGN ' })).items.map((item) => item.id)).toEqual(['patterns']);
    },
  },
  {
    name: 'the title counts only the visible courses',
    run: (view) => {
      expect(view(props()).title).toBe('Courses (2)');
      expect(view(props({ query: 'type' })).title).toBe('Courses (1)');
    },
  },
  {
    name: 'an empty search and an empty catalog give different messages',
    run: (view) => {
      expect(view(props({ query: 'react' })).empty).toBe('No courses match "react"');
      expect(view(props({ courses: [] })).empty).toBe('No courses yet');
      expect(view(props()).empty).toBeNull();
    },
  },
  {
    name: 'a load error replaces the list with a message',
    run: (view) => {
      expect(view(props({ courses: [], failed: true }))).toEqual({
        title: 'Courses',
        items: [],
        empty: 'Could not load courses',
      });
    },
  },
];
