import { HttpError, NetworkError, type Course, type CourseApi } from './http.js';
import { retry, type RetryInfo, type RetryPolicy } from './retry.js';

const TEMPORARY_STATUSES = [408, 429, 500, 502, 503, 504];

export function isRetryable(error: unknown): boolean {
  if (error instanceof NetworkError) return true;
  return error instanceof HttpError && TEMPORARY_STATUSES.includes(error.status);
}

export const COURSE_POLICY: RetryPolicy = {
  attempts: 4,
  baseDelayMs: 200,
  maxDelayMs: 1000,
  shouldRetry: isRetryable,
};

export function loadCourse(api: CourseApi, id: string, onRetry?: (info: RetryInfo) => void): Promise<Course> {
  return retry(() => api.getCourse(id), COURSE_POLICY, onRetry);
}
