import { describe, expect, it, vi } from 'vitest';
import { createEnrollInCourse } from '../../src/enroll';
import type { CourseRepository } from '../../src/ports';
import { createInMemoryEnrollmentStore } from '../../src/testing/in-memory-enrollment-store';
import { NOW, fixedClock, memoryCourses } from './fakes';

const courses = () => memoryCourses([{ id: 'c1', title: 'Patterns' }, { id: 'c2', title: 'TypeScript' }]);

describe('createEnrollInCourse', () => {
  it('enrolls a student and stores the time from the clock', async () => {
    const enrollments = createInMemoryEnrollmentStore();
    const enroll = createEnrollInCourse({ courses: courses(), enrollments, clock: fixedClock });
    const expected = { studentId: 's1', courseId: 'c1', enrolledAt: NOW.toISOString() };
    expect(await enroll('s1', 'c1')).toEqual({ ok: true, enrollment: expected });
    expect(await enrollments.listFor('s1')).toEqual([expected]);
  });

  it('refuses an unknown course and stores nothing', async () => {
    const enrollments = createInMemoryEnrollmentStore();
    const add = vi.spyOn(enrollments, 'add');
    const enroll = createEnrollInCourse({ courses: courses(), enrollments, clock: fixedClock });
    expect(await enroll('s1', 'c9')).toEqual({ ok: false, reason: 'course-not-found' });
    expect(add).not.toHaveBeenCalled();
  });

  it('refuses a second enrollment in the same course but lets another student in', async () => {
    const enrollments = createInMemoryEnrollmentStore();
    const enroll = createEnrollInCourse({ courses: courses(), enrollments, clock: fixedClock });
    await enroll('s1', 'c1');
    expect(await enroll('s1', 'c1')).toEqual({ ok: false, reason: 'already-enrolled' });
    expect((await enroll('s2', 'c1')).ok).toBe(true);
    expect((await enroll('s1', 'c2')).ok).toBe(true);
    expect(await enrollments.listFor('s1')).toHaveLength(2);
  });

  it('lets errors of a port reach the caller', async () => {
    const broken: CourseRepository = {
      getById: async () => {
        throw new Error('Course API responded with 503');
      },
    };
    const enroll = createEnrollInCourse({ courses: broken, enrollments: createInMemoryEnrollmentStore(), clock: fixedClock });
    await expect(enroll('s1', 'c1')).rejects.toThrow('Course API responded with 503');
  });
});

describe('createInMemoryEnrollmentStore', () => {
  it('starts from the given enrollments and answers has and listFor', async () => {
    const store = createInMemoryEnrollmentStore([{ studentId: 's1', courseId: 'c1', enrolledAt: '2026-12-01T00:00:00.000Z' }]);
    expect(await store.has('s1', 'c1')).toBe(true);
    expect(await store.has('s1', 'c2')).toBe(false);
    expect(await store.has('s2', 'c1')).toBe(false);
    await store.add({ studentId: 's1', courseId: 'c2', enrolledAt: NOW.toISOString() });
    expect((await store.listFor('s1')).map((e) => e.courseId)).toEqual(['c1', 'c2']);
    expect(await store.listFor('s2')).toEqual([]);
  });

  it('keeps its own copies: outside changes do not leak in', async () => {
    const initial = [{ studentId: 's1', courseId: 'c1', enrolledAt: '2026-12-01T00:00:00.000Z' }];
    const store = createInMemoryEnrollmentStore(initial);
    initial[0]!.courseId = 'changed';
    initial.push({ studentId: 's1', courseId: 'c3', enrolledAt: '2026-12-01T00:00:00.000Z' });
    const listed = await store.listFor('s1');
    listed[0]!.courseId = 'changed again';
    listed.push({ studentId: 's1', courseId: 'c4', enrolledAt: '2026-12-01T00:00:00.000Z' });
    expect((await store.listFor('s1')).map((e) => e.courseId)).toEqual(['c1']);
  });

  it('two stores do not share enrollments', async () => {
    const a = createInMemoryEnrollmentStore();
    const b = createInMemoryEnrollmentStore();
    await a.add({ studentId: 's1', courseId: 'c1', enrolledAt: NOW.toISOString() });
    expect(await b.has('s1', 'c1')).toBe(false);
  });
});
