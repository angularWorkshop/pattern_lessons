import { describe, expect, it } from 'vitest';
import { loadCatalog, openCourse } from '../../src/catalog';
import { CourseRepositoryError, type CourseRepository } from '../../src/course-repository';
import { createRestCourseRepository } from '../../src/rest-course-repository';
import { BASE, course, dto, fakeFetch, memoryRepository } from './fakes';

function failing(error: Error): CourseRepository {
  return {
    list: async () => {
      throw error;
    },
    getById: async () => {
      throw error;
    },
  };
}

describe('catalog on the CourseRepository port', () => {
  it('loadCatalog works with any repository and shows the newest courses first', async () => {
    const repository = memoryRepository([
      course('c1', { updatedAt: new Date('2026-12-01T00:00:00.000Z') }),
      course('c2', { title: 'Patterns', lessonCount: 3, price: null, updatedAt: new Date('2026-12-05T00:00:00.000Z') }),
    ]);
    expect(await loadCatalog(repository)).toEqual({
      status: 'ready',
      cards: [
        { id: 'c2', title: 'Patterns', lessons: '3 lessons', price: 'Free' },
        { id: 'c1', title: 'Course c1', lessons: '12 lessons', price: '49.00' },
      ],
    });
  });

  it('loadCatalog shows the repository error message', async () => {
    const view = await loadCatalog(failing(new CourseRepositoryError('Course API responded with 503')));
    expect(view).toEqual({ status: 'error', message: 'Course API responded with 503' });
  });

  it('a bug in the code is not hidden behind an error screen', async () => {
    await expect(loadCatalog(failing(new TypeError('x is undefined')))).rejects.toThrow('x is undefined');
    await expect(openCourse(failing(new TypeError('x is undefined')), 'c1')).rejects.toThrow('x is undefined');
  });

  it('openCourse shows a card, not-found or the error', async () => {
    const repository = memoryRepository([course('c1', { price: 19.5 })]);
    expect(await openCourse(repository, 'c1')).toEqual({
      status: 'ready',
      card: { id: 'c1', title: 'Course c1', lessons: '12 lessons', price: '19.50' },
    });
    expect(await openCourse(repository, 'c9')).toEqual({ status: 'not-found' });
    expect(await openCourse(failing(new CourseRepositoryError('Course API is unreachable')), 'c1')).toEqual({
      status: 'error',
      message: 'Course API is unreachable',
    });
  });

  it('the same catalog runs on the REST adapter over HTTP', async () => {
    const fetchFn = fakeFetch({
      [`${BASE}/courses`]: { status: 200, body: [dto('c1', { price_cents: 2500 })] },
      [`${BASE}/courses/c1`]: { status: 200, body: dto('c1', { price_cents: 2500 }) },
    });
    const repository = createRestCourseRepository(fetchFn, BASE);
    expect(await loadCatalog(repository)).toEqual({
      status: 'ready',
      cards: [{ id: 'c1', title: 'Course c1', lessons: '12 lessons', price: '25.00' }],
    });
    expect(await openCourse(repository, 'c1')).toMatchObject({ status: 'ready' });
    expect(await openCourse(repository, 'c2')).toEqual({ status: 'not-found' });
    expect(fetchFn).toHaveBeenCalledTimes(3);
  });
});
