import { COURSE_POLICY, isRetryable, loadCourse } from '../../src/course-loader.js';
import type { RetryInfo } from '../../src/retry.js';
import { HttpError, NetworkError, type Course, type CourseApi } from '../../src/http.js';

const course: Course = { id: 'patterns', title: 'Design Patterns' };

// A fake API that throws the given errors one by one and then returns the course.
const fakeApi = (...errors: Error[]) => {
  const getCourse = vi.fn(async (id: string) => {
    const error = errors.shift();
    if (error) throw error;
    return { ...course, id };
  });
  const api: CourseApi = { getCourse };
  return { api, getCourse };
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('isRetryable', () => {
  it('retries network errors and temporary statuses only', () => {
    expect(isRetryable(new NetworkError())).toBe(true);
    for (const status of [408, 429, 500, 502, 503, 504]) expect(isRetryable(new HttpError(status)), String(status)).toBe(true);
    for (const status of [400, 401, 403, 404, 409, 422, 501]) expect(isRetryable(new HttpError(status)), String(status)).toBe(false);
    expect(isRetryable(new Error('bug in our code'))).toBe(false);
    expect(isRetryable('503')).toBe(false);
  });
});

describe('loadCourse', () => {
  it('uses four tries with pauses from 200 ms up to 1 s', () => {
    expect(COURSE_POLICY).toMatchObject({ attempts: 4, baseDelayMs: 200, maxDelayMs: 1000, shouldRetry: isRetryable });
  });

  it('gets through two 503 answers', async () => {
    const { api, getCourse } = fakeApi(new HttpError(503), new NetworkError());
    const result = loadCourse(api, 'patterns');
    await vi.advanceTimersByTimeAsync(200);
    expect(getCourse).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(400);
    await expect(result).resolves.toEqual(course);
    expect(getCourse).toHaveBeenCalledTimes(3);
    expect(getCourse).toHaveBeenNthCalledWith(3, 'patterns');
  });

  it('does not retry a 404', async () => {
    const notFound = new HttpError(404);
    const { api, getCourse } = fakeApi(notFound);
    await expect(loadCourse(api, 'missing')).rejects.toBe(notFound);
    expect(getCourse).toHaveBeenCalledTimes(1);
  });

  it('gives up after four tries with the last error and reports three retries', async () => {
    const last = new HttpError(502);
    const { api, getCourse } = fakeApi(new HttpError(503), new HttpError(503), new NetworkError(), last, new HttpError(503));
    const onRetry = vi.fn((info: RetryInfo) => info.delayMs);
    const result = loadCourse(api, 'patterns', onRetry);
    const check = expect(result).rejects.toBe(last);
    await vi.advanceTimersByTimeAsync(200 + 400 + 800);
    await check;
    expect(getCourse).toHaveBeenCalledTimes(4);
    expect(onRetry.mock.results.map((r) => r.value)).toEqual([200, 400, 800]);
  });
});
