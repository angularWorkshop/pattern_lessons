import { describe, expect, it, vi } from 'vitest';
import { CourseRepositoryError } from '../../src/course-repository';
import { createRestCourseRepository } from '../../src/rest-course-repository';
import { BASE, dto, fakeFetch } from './fakes';

describe('createRestCourseRepository', () => {
  it('list requests /courses once and turns DTOs into courses', async () => {
    const fetchFn = fakeFetch({
      [`${BASE}/courses`]: {
        status: 200,
        body: [dto('c1'), dto('c2', { title: 'Patterns', lessons_count: 3, price_cents: null, updated_at: '2026-12-05T08:00:00.000Z' })],
      },
    });
    const courses = await createRestCourseRepository(fetchFn, BASE).list();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(fetchFn).toHaveBeenCalledWith(`${BASE}/courses`);
    expect(courses).toEqual([
      { id: 'c1', title: 'Course c1', lessonCount: 12, price: 49, updatedAt: new Date('2026-12-01T10:00:00.000Z') },
      { id: 'c2', title: 'Patterns', lessonCount: 3, price: null, updatedAt: new Date('2026-12-05T08:00:00.000Z') },
    ]);
  });

  it('does not double the slash when the base URL ends with one', async () => {
    const fetchFn = fakeFetch({ [`${BASE}/courses`]: { status: 200, body: [] } });
    await createRestCourseRepository(fetchFn, `${BASE}/`).list();
    expect(fetchFn).toHaveBeenCalledWith(`${BASE}/courses`);
  });

  it('getById requests one course with an encoded id', async () => {
    const fetchFn = fakeFetch({
      [`${BASE}/courses/c1`]: { status: 200, body: dto('c1', { price_cents: 1999 }) },
      [`${BASE}/courses/react%20basics%2F2`]: { status: 200, body: dto('react basics/2') },
    });
    const repository = createRestCourseRepository(fetchFn, BASE);
    expect(await repository.getById('c1')).toMatchObject({ id: 'c1', price: 19.99 });
    expect((await repository.getById('react basics/2'))?.id).toBe('react basics/2');
  });

  it('getById returns null for 404', async () => {
    const repository = createRestCourseRepository(fakeFetch({}), BASE);
    await expect(repository.getById('missing')).resolves.toBeNull();
  });

  it('turns other statuses into CourseRepositoryError with the status', async () => {
    const repository = createRestCourseRepository(
      fakeFetch({ [`${BASE}/courses`]: { status: 503 }, [`${BASE}/courses/c1`]: { status: 500 } }),
      BASE,
    );
    const listError = await repository.list().catch((e: unknown) => e);
    expect(listError).toBeInstanceOf(CourseRepositoryError);
    expect(listError).toHaveProperty('message', 'Course API responded with 503');
    await expect(repository.getById('c1')).rejects.toThrow('Course API responded with 500');
  });

  it('a 404 on the list is an error, not an empty catalog', async () => {
    const repository = createRestCourseRepository(fakeFetch({}), BASE);
    await expect(repository.list()).rejects.toThrow('Course API responded with 404');
  });

  it('turns a network failure into CourseRepositoryError and keeps the cause', async () => {
    const offline = new TypeError('Failed to fetch');
    const fetchFn = vi.fn(async () => {
      throw offline;
    });
    const error = await createRestCourseRepository(fetchFn, BASE)
      .getById('c1')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CourseRepositoryError);
    expect(error).toHaveProperty('message', 'Course API is unreachable');
    expect(error).toHaveProperty('cause', offline);
  });
});
