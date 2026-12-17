import { implementations } from '../implementations';
import { failingCases } from '../student-case';
import { cases } from '../student/repository.cases';
import {
  ignoresMentor,
  ignoresVersion,
  insertionOrder,
  keepsVersion,
  sharesObjects,
  throwsOnMissing,
} from './mutants/repositories';

describe('your contract checks in tests/student/repository.cases.ts', () => {
  it('there are at least 6 of them, each with its own name', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
    const names = cases.map((check) => check.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(implementations)('all of them pass on the %s repository', async (_, create) => {
    expect(await failingCases(cases, create)).toEqual([]);
  });

  it('catch the repository that hands out its stored objects', async () => {
    expect(await failingCases(cases, sharesObjects)).not.toEqual([]);
  });

  it('catch the repository that saves a stale version', async () => {
    expect(await failingCases(cases, ignoresVersion)).not.toEqual([]);
  });

  it('catch the repository that does not increase the version', async () => {
    expect(await failingCases(cases, keepsVersion)).not.toEqual([]);
  });

  it('catch the repository that returns the queue in insertion order', async () => {
    expect(await failingCases(cases, insertionOrder)).not.toEqual([]);
  });

  it('catch the repository that throws for an unknown id', async () => {
    expect(await failingCases(cases, throwsOnMissing)).not.toEqual([]);
  });

  it('catch the repository that returns other mentors\' submissions', async () => {
    expect(await failingCases(cases, ignoresMentor)).not.toEqual([]);
  });
});
