import { getCourseClient, initCourseClient, resetCourseClient } from '../../src/client-instance.js';
import type { Course } from '../../src/course.js';

function fakeFetch(title: string) {
  return vi.fn(async (url: string): Promise<Course> => {
    const match = /\/courses\/([^?]+)\?locale=(.+)$/.exec(url);
    return { id: match?.[1] ?? '?', title, locale: match?.[2] ?? '?' };
  });
}

const realFetch = vi.fn(async () => {
  throw new Error('Real network is not available in tests');
});

beforeEach(() => {
  realFetch.mockClear();
  vi.stubGlobal('fetch', realFetch);
});

afterEach(() => {
  resetCourseClient();
  vi.unstubAllGlobals();
});

describe('course client instance', () => {
  it('getCourseClient returns the client made by initCourseClient', () => {
    const client = initCourseClient({ baseUrl: 'https://api.test', fetchCourse: fakeFetch('Patterns') });
    expect(getCourseClient()).toBe(client);
    expect(getCourseClient()).toBe(getCourseClient());
  });

  it('getCourseClient before initCourseClient is an error', () => {
    expect(() => getCourseClient()).toThrow('Course client is not initialized');
    expect(realFetch).not.toHaveBeenCalled();
  });

  it('a second initCourseClient without a reset is an error', () => {
    const first = initCourseClient({ baseUrl: 'https://api.test', fetchCourse: fakeFetch('First') });
    expect(() => initCourseClient({ baseUrl: 'https://api.test', fetchCourse: fakeFetch('Second') })).toThrow(
      'Course client is already initialized',
    );
    expect(getCourseClient()).toBe(first);
  });

  it('after resetCourseClient there is no client until the next init', () => {
    initCourseClient({ baseUrl: 'https://api.test', fetchCourse: fakeFetch('Patterns') });
    resetCourseClient();
    expect(() => getCourseClient()).toThrow('Course client is not initialized');
  });

  it('after a reset a new init gets a new client with its own fetch and an empty cache', async () => {
    const oldFetch = fakeFetch('Old');
    const first = initCourseClient({ baseUrl: 'https://api.test', fetchCourse: oldFetch });
    await getCourseClient().getCourse('intro');
    resetCourseClient();
    const newFetch = fakeFetch('New');
    const second = initCourseClient({ baseUrl: 'https://api.test', fetchCourse: newFetch });
    expect(second).not.toBe(first);
    expect((await getCourseClient().getCourse('intro')).title).toBe('New');
    expect(newFetch).toHaveBeenCalledTimes(1);
    expect(oldFetch).toHaveBeenCalledTimes(1);
    expect(getCourseClient().requestCount()).toBe(1);
  });

  it('a reset without a client does nothing', () => {
    resetCourseClient();
    expect(() => getCourseClient()).toThrow('Course client is not initialized');
    const client = initCourseClient({ baseUrl: 'https://api.test', fetchCourse: fakeFetch('Patterns') });
    expect(getCourseClient()).toBe(client);
  });
});
