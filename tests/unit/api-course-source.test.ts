import { describe, expect, it, vi } from 'vitest';
import { createApiCourseSource } from '../../src/api-course-source';
import type { CourseSource } from '../../src/course-card';
import type { ApiCourseDto, ApiCoursePage, ApiResponse, CoursesApi } from '../../src/courses-api';
import { renderCatalog } from '../../src/catalog';

function course(uuid: string, name: string, price: number | null = null): ApiCourseDto {
  return { uuid, name, price_kopecks: price, lessons: [{ id: 'l1' }], difficulty: 1 };
}

function ok<T>(data: T): ApiResponse<T> {
  return { ok: true, data };
}

function fail<T>(code: string): ApiResponse<T> {
  return { ok: false, error_code: code };
}

function fakeApi(pages: ApiResponse<ApiCoursePage>[], single: ApiResponse<ApiCourseDto> = fail('NOT_FOUND')) {
  const getCourses = vi.fn(async (cursor: string | null) => {
    const index = cursor === null ? 0 : Number(cursor.slice(1)) - 1;
    const page = pages[index];
    if (!page) throw new Error(`unexpected cursor ${cursor}`);
    return page;
  });
  const getCourse = vi.fn(async (_uuid: string) => single);
  const api: CoursesApi = { getCourses, getCourse };
  return { api, getCourses, getCourse };
}

describe('createApiCourseSource', () => {
  it('list reads every page in order and returns card models', async () => {
    const { api, getCourses } = fakeApi([
      ok({ items: [course('a', 'Algorithms'), course('b', 'Backend')], next_cursor: 'p2' }),
      ok({ items: [course('c', 'CSS')], next_cursor: 'p3' }),
      ok({ items: [course('d', 'Docker', 99000)], next_cursor: null }),
    ]);

    const cards = await createApiCourseSource(api).list();

    expect(cards.map((card) => card.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(cards[3]).toMatchObject({ title: 'Docker', priceRub: 990, isFree: false, level: 'beginner' });
    expect(getCourses).toHaveBeenCalledTimes(3);
    expect(getCourses).toHaveBeenNthCalledWith(1, null);
    expect(getCourses).toHaveBeenNthCalledWith(2, 'p2');
    expect(getCourses).toHaveBeenNthCalledWith(3, 'p3');
  });

  it('list with a single page asks the API once', async () => {
    const { api, getCourses } = fakeApi([ok({ items: [course('a', 'Algorithms')], next_cursor: null })]);

    expect(await createApiCourseSource(api).list()).toHaveLength(1);
    expect(getCourses).toHaveBeenCalledTimes(1);
  });

  it('list turns an API error into an exception', async () => {
    const { api } = fakeApi([fail('RATE_LIMITED')]);

    await expect(createApiCourseSource(api).list()).rejects.toThrow('Courses API error: RATE_LIMITED');
  });

  it('an error on a later page fails the whole list', async () => {
    const { api } = fakeApi([ok({ items: [course('a', 'Algorithms')], next_cursor: 'p2' }), fail('SERVER_ERROR')]);

    await expect(createApiCourseSource(api).list()).rejects.toThrow('Courses API error: SERVER_ERROR');
  });

  it('find returns the card model of one course', async () => {
    const { api, getCourse } = fakeApi([], ok(course('c-7', ' Testing ', 150000)));

    const card = await createApiCourseSource(api).find('c-7');

    expect(card).toMatchObject({ id: 'c-7', title: 'Testing', priceRub: 1500 });
    expect(getCourse).toHaveBeenCalledTimes(1);
    expect(getCourse).toHaveBeenCalledWith('c-7');
  });

  it('find returns null when the API says NOT_FOUND', async () => {
    const { api } = fakeApi([], fail('NOT_FOUND'));

    expect(await createApiCourseSource(api).find('missing')).toBeNull();
  });

  it('find throws on any other API error', async () => {
    const { api } = fakeApi([], fail('FORBIDDEN'));

    await expect(createApiCourseSource(api).find('c-7')).rejects.toThrow('Courses API error: FORBIDDEN');
  });
});

describe('the catalog works with the adapted source', () => {
  it('renderCatalog prints cards from the API without knowing about it', async () => {
    const { api } = fakeApi([
      ok({ items: [course('a', 'Algorithms')], next_cursor: 'p2' }),
      ok({ items: [{ ...course('d', 'Docker', 1299000), difficulty: 3, start_date: '2027-02-01' }], next_cursor: null }),
    ]);
    const source: CourseSource = createApiCourseSource(api);

    expect(await renderCatalog(source)).toEqual([
      'Algorithms · Free · 1 lessons · beginner · open now',
      'Docker · 12 990 RUB · 1 lessons · advanced · starts 2027-02-01',
    ]);
  });
});
