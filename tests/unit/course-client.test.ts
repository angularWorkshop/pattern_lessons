import { CourseClient } from '../../src/course-client.js';
import type { Course } from '../../src/course.js';

function fakeFetch(title: string) {
  return vi.fn(async (url: string): Promise<Course> => {
    const match = /\/courses\/([^?]+)\?locale=(.+)$/.exec(url);
    return { id: match?.[1] ?? '?', title, locale: match?.[2] ?? '?' };
  });
}

describe('CourseClient', () => {
  it('loads a course once and then serves it from the cache', async () => {
    const fetchCourse = fakeFetch('Patterns');
    const client = new CourseClient({ baseUrl: 'https://one.test', fetchCourse });
    const first = await client.getCourse('first-course');
    const second = await client.getCourse('first-course');
    expect(first).toEqual({ id: 'first-course', title: 'Patterns', locale: 'en' });
    expect(second).toBe(first);
    expect(fetchCourse).toHaveBeenCalledTimes(1);
    expect(fetchCourse).toHaveBeenCalledWith('https://one.test/courses/first-course?locale=en');
    expect(client.requestCount()).toBe(1);
  });

  it('two clients do not share loaded courses', async () => {
    const fetchA = fakeFetch('From A');
    const fetchB = fakeFetch('From B');
    const a = new CourseClient({ baseUrl: 'https://a.test', fetchCourse: fetchA });
    const b = new CourseClient({ baseUrl: 'https://b.test', fetchCourse: fetchB });
    await a.getCourse('shared');
    const fromB = await b.getCourse('shared');
    expect(fromB.title).toBe('From B');
    expect(fetchB).toHaveBeenCalledWith('https://b.test/courses/shared?locale=en');
    expect(a.requestCount()).toBe(1);
    expect(b.requestCount()).toBe(1);
  });

  it('the locale of one client does not reach the next client', async () => {
    const ru = new CourseClient({ baseUrl: 'https://ru.test', fetchCourse: fakeFetch('RU'), locale: 'ru' });
    const plain = new CourseClient({ baseUrl: 'https://plain.test', fetchCourse: fakeFetch('Plain') });
    expect(ru.locale).toBe('ru');
    expect(plain.locale).toBe('en');
    expect((await plain.getCourse('locale-check')).locale).toBe('en');
  });

  it('creating a second client does not change the first one', async () => {
    const firstFetch = fakeFetch('First');
    const first = new CourseClient({ baseUrl: 'https://first.test', fetchCourse: firstFetch });
    new CourseClient({ baseUrl: 'https://second.test', fetchCourse: fakeFetch('Second'), locale: 'de' });
    expect((await first.getCourse('url-check')).title).toBe('First');
    expect(firstFetch).toHaveBeenCalledWith('https://first.test/courses/url-check?locale=en');
  });
});
