import { describe, expect, it } from 'vitest';
import { courseListView } from '../../src/course-list-view';
import type { CourseListProps } from '../../src/courses';
import { failingCases } from '../student-case';
import { cases } from '../student/course-list-view.cases';
import {
  caseSensitiveSearch,
  loadErrorIgnored,
  missingProgressAsZeroDone,
  noMatchLooksLikeEmptyCatalog,
  titleCountsEveryCourse,
  type CourseListView,
} from './mutants/course-list-view';

describe('your checks in tests/student/course-list-view.cases.ts', () => {
  it('there are at least 5 of them, each with its own name', () => {
    expect(cases.length).toBeGreaterThanOrEqual(5);
    const names = cases.map((check) => check.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('all of them pass on the real courseListView', async () => {
    expect(cases.length).toBeGreaterThan(0);
    expect(await failingCases(cases, courseListView)).toEqual([]);
  });

  it('they call courseListView with plain props only, no repository and no functions inside', async () => {
    const seen: CourseListProps[] = [];
    const recording: CourseListView = (props) => {
      seen.push(structuredClone(props));
      return courseListView(props);
    };

    await failingCases(cases, recording);

    expect(seen.length).toBeGreaterThan(0);
    for (const props of seen) {
      expect(Object.keys(props).sort()).toEqual(['courses', 'failed', 'progressByCourse', 'query']);
    }
  });

  it('catch the version that shows "0% done" for a course without progress', async () => {
    expect(await failingCases(cases, missingProgressAsZeroDone)).not.toEqual([]);
  });

  it('catch the version whose search depends on letter case', async () => {
    expect(await failingCases(cases, caseSensitiveSearch)).not.toEqual([]);
  });

  it('catch the version that counts every course in the title, not the visible ones', async () => {
    expect(await failingCases(cases, titleCountsEveryCourse)).not.toEqual([]);
  });

  it('catch the version that says "No courses yet" when the search found nothing', async () => {
    expect(await failingCases(cases, noMatchLooksLikeEmptyCatalog)).not.toEqual([]);
  });

  it('catch the version that ignores a load error', async () => {
    expect(await failingCases(cases, loadErrorIgnored)).not.toEqual([]);
  });
});
