import type { ReaderFactory } from '../../src/progress-reader.js';
import { httpReaderFactory, localReaderFactory } from '../reader-factories.js';
import { failingCases } from '../student-case.js';
import { cases } from '../student/progress-reader.cases.js';
import {
  sharesStoredObject,
  throwsForUnknownCourse,
  undefinedForUnknownCourse,
  unsortedCourseList,
} from './mutants/readers.js';

describe('your contract checks in tests/student/progress-reader.cases.ts', () => {
  it('there are at least 5 of them, each with its own name', () => {
    expect(cases.length).toBeGreaterThanOrEqual(5);
    const names = cases.map((check) => check.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('each check creates its readers through the factory it gets', async () => {
    let created = 0;
    const counting: ReaderFactory = (seed) => {
      created += 1;
      return localReaderFactory(seed);
    };
    for (const check of cases) {
      const before = created;
      await check.run(counting);
      expect(created, check.name).toBeGreaterThan(before);
    }
    expect(cases.length).toBeGreaterThan(0);
  });

  it('all of them pass on the local storage reader', async () => {
    expect(await failingCases(cases, localReaderFactory)).toEqual([]);
  });

  it('all of them pass on the http reader', async () => {
    expect(await failingCases(cases, httpReaderFactory)).toEqual([]);
  });

  it('catch the reader that returns undefined for an unknown course', async () => {
    expect(await failingCases(cases, undefinedForUnknownCourse)).not.toEqual([]);
  });

  it('catch the reader that throws for an unknown course', async () => {
    expect(await failingCases(cases, throwsForUnknownCourse)).not.toEqual([]);
  });

  it('catch the reader that hands out its stored object', async () => {
    expect(await failingCases(cases, sharesStoredObject)).not.toEqual([]);
  });

  it('catch the reader that lists courses unsorted', async () => {
    expect(await failingCases(cases, unsortedCourseList)).not.toEqual([]);
  });
});
