import { describe, expect, it, vi } from 'vitest';
import { systemClock } from '../../src/adapters/system-clock';
import { createApp } from '../../src/composition-root';
import { createInMemoryEnrollmentStore } from '../../src/testing/in-memory-enrollment-store';
import { API, NOW, fakeFetch, fixedClock, memoryCourses, memoryStorage } from './fakes';

const catalog = [{ id: 'c1', title: 'Patterns' }];

describe('createApp', () => {
  it('wires the real adapters: course over HTTP, enrollment in storage', async () => {
    const fetchFn = fakeFetch(catalog);
    const storage = memoryStorage();
    const app = createApp({ apiUrl: API, fetchFn, storage }, { clock: fixedClock });
    const result = await app.enrollInCourse('s1', 'c1');
    expect(result.ok).toBe(true);
    expect(fetchFn).toHaveBeenCalledWith(`${API}/courses/c1`);
    expect(JSON.parse(storage.data.get('enrollments') ?? '[]')).toEqual([
      { studentId: 's1', courseId: 'c1', enrolledAt: NOW.toISOString() },
    ]);
  });

  it('uses the system clock when no clock is given', async () => {
    const app = createApp({ apiUrl: API, fetchFn: fakeFetch(catalog), storage: memoryStorage() });
    expect(app.adapters.clock).toBe(systemClock);
    vi.useFakeTimers({ now: new Date('2026-12-20T12:00:00.000Z') });
    const result = await app.enrollInCourse('s1', 'c1');
    vi.useRealTimers();
    expect(result).toMatchObject({ ok: true, enrollment: { enrolledAt: '2026-12-20T12:00:00.000Z' } });
  });

  it('an override replaces only that adapter', async () => {
    const fetchFn = fakeFetch(catalog);
    const storage = memoryStorage();
    const enrollments = createInMemoryEnrollmentStore();
    const app = createApp({ apiUrl: API, fetchFn, storage }, { enrollments, clock: fixedClock });
    await app.enrollInCourse('s1', 'c1');
    expect(app.adapters.enrollments).toBe(enrollments);
    expect(await enrollments.has('s1', 'c1')).toBe(true);
    expect(storage.data.size).toBe(0);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('does not build a real adapter that is overridden', async () => {
    const fetchFn = fakeFetch(catalog);
    const courses = memoryCourses(catalog);
    const app = createApp({ apiUrl: API, fetchFn, storage: memoryStorage() }, { courses });
    await app.enrollInCourse('s1', 'c1');
    expect(app.adapters.courses).toBe(courses);
    expect(courses.getById).toHaveBeenCalledWith('c1');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('creates each adapter once, so the use case sees its own earlier writes', async () => {
    const app = createApp({ apiUrl: API, fetchFn: fakeFetch(catalog), storage: memoryStorage() }, { clock: fixedClock });
    const first = app.adapters.enrollments;
    await app.enrollInCourse('s1', 'c1');
    expect(await app.enrollInCourse('s1', 'c1')).toEqual({ ok: false, reason: 'already-enrolled' });
    expect(app.adapters.enrollments).toBe(first);
  });

  it('two apps on two storages do not share enrollments', async () => {
    const one = createApp({ apiUrl: API, fetchFn: fakeFetch(catalog), storage: memoryStorage() });
    const two = createApp({ apiUrl: API, fetchFn: fakeFetch(catalog), storage: memoryStorage() });
    await one.enrollInCourse('s1', 'c1');
    expect((await two.enrollInCourse('s1', 'c1')).ok).toBe(true);
  });

  it('refuses to start without apiUrl', () => {
    expect(() => createApp({ apiUrl: '', fetchFn: fakeFetch(catalog), storage: memoryStorage() })).toThrow('apiUrl is required');
  });
});
