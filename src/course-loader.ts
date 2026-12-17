import type { Course, CourseApi } from './http.js';
import type { RetryInfo, RetryPolicy } from './retry.js';

// TODO: true only for failures that may go away if you ask again.
export function isRetryable(error: unknown): boolean {
  throw new Error('Not implemented: isRetryable');
}

// TODO: the policy for loading a course.
export const COURSE_POLICY: RetryPolicy = {
  attempts: 0,
  baseDelayMs: 0,
  maxDelayMs: 0,
  shouldRetry: () => false,
};

// TODO: load the course through retry with COURSE_POLICY.
export function loadCourse(api: CourseApi, id: string, onRetry?: (info: RetryInfo) => void): Promise<Course> {
  throw new Error('Not implemented: loadCourse');
}
