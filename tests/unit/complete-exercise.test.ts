import { describe, expect, it, vi } from 'vitest';
import { createCompleteExercise } from '../../src/application/complete-exercise';
import type { CertificateIssuer, ProgressStore } from '../../src/application/ports';
import { isCourseComplete, recordCompletion, type CourseProgress } from '../../src/domain/course-progress';

const NOW = new Date('2026-12-17T09:30:00.000Z');

function progress(fields: Partial<CourseProgress> = {}): CourseProgress {
  return {
    studentId: 's1',
    courseId: 'patterns',
    exerciseIds: ['e1', 'e2', 'e3'],
    completed: ['e1'],
    passingScore: 70,
    ...fields,
  };
}

function setup(start: CourseProgress = progress()) {
  const calls: string[] = [];
  let stored = start;
  const store: ProgressStore = {
    load: vi.fn(async () => stored),
    save: vi.fn(async (p: CourseProgress) => {
      calls.push('save');
      stored = p;
    }),
  };
  const certificates: CertificateIssuer = {
    issue: vi.fn(async () => {
      calls.push('issue');
      return 'cert-1';
    }),
  };
  const complete = createCompleteExercise({ progress: store, certificates, clock: { now: () => NOW } });
  return { store, certificates, complete, calls, stored: () => stored };
}

const input = (exerciseId: string, score = 90) => ({ studentId: 's1', courseId: 'patterns', exerciseId, score });

describe('course progress rules (domain)', () => {
  it('recordCompletion returns a new progress, keeps the old one and ignores a repeat', () => {
    const before = progress();
    const after = recordCompletion(before, 'e2');
    expect(after.completed).toEqual(['e1', 'e2']);
    expect(before.completed).toEqual(['e1']);
    expect(recordCompletion(after, 'e2')).toBe(after);
    expect(() => recordCompletion(before, 'e9')).toThrow('Unknown exercise: e9');
  });

  it('a course is complete when every exercise is completed', () => {
    expect(isCourseComplete(progress())).toBe(false);
    expect(isCourseComplete(progress({ completed: ['e3', 'e1', 'e2'] }))).toBe(true);
    expect(isCourseComplete(progress({ exerciseIds: [], completed: [] }))).toBe(false);
    expect(isCourseComplete(progress({ completed: ['e1', 'e2', 'removed-exercise'] }))).toBe(false);
  });
});

describe('createCompleteExercise (application)', () => {
  it('a score below the passing score changes nothing', async () => {
    const { complete, store, certificates } = setup();
    expect(await complete(input('e2', 69))).toEqual({ status: 'failed', score: 69, passingScore: 70 });
    expect(store.save).not.toHaveBeenCalled();
    expect(certificates.issue).not.toHaveBeenCalled();
  });

  it('a passed exercise is saved once and reported with counts', async () => {
    const { complete, store, stored } = setup();
    expect(await complete(input('e2', 70))).toEqual({ status: 'exercise-completed', completed: 2, total: 3 });
    expect(store.save).toHaveBeenCalledTimes(1);
    expect(stored().completed).toEqual(['e1', 'e2']);
  });

  it('the last exercise saves progress first and then issues one certificate with the clock time', async () => {
    const { complete, certificates, calls } = setup(progress({ completed: ['e1', 'e2'] }));
    expect(await complete(input('e3'))).toEqual({ status: 'course-completed', certificateId: 'cert-1' });
    expect(calls).toEqual(['save', 'issue']);
    expect(certificates.issue).toHaveBeenCalledWith('s1', 'patterns', '2026-12-17T09:30:00.000Z');
  });

  it('a repeated exercise is not saved again and does not issue a second certificate', async () => {
    const { complete, store, certificates } = setup(progress({ completed: ['e1', 'e2', 'e3'] }));
    expect(await complete(input('e3'))).toEqual({ status: 'already-completed' });
    expect(store.save).not.toHaveBeenCalled();
    expect(certificates.issue).not.toHaveBeenCalled();
  });

  it('an unknown exercise is an error and nothing is saved', async () => {
    const { complete, store } = setup();
    await expect(complete(input('e9'))).rejects.toThrow('Unknown exercise: e9');
    expect(store.save).not.toHaveBeenCalled();
  });

  it('loads the progress of the given student and course', async () => {
    const { complete, store } = setup();
    await complete({ studentId: 's7', courseId: 'patterns', exerciseId: 'e2', score: 80 });
    expect(store.load).toHaveBeenCalledWith('s7', 'patterns');
  });
});
