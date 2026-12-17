import { CourseClient } from './course-client.js';
import type { ClientConfig } from './course.js';

let client: CourseClient | undefined;

export function initCourseClient(config: ClientConfig): CourseClient {
  if (client) {
    throw new Error('Course client is already initialized');
  }
  client = new CourseClient(config);
  return client;
}

export function getCourseClient(): CourseClient {
  if (!client) {
    throw new Error('Course client is not initialized');
  }
  return client;
}

export function resetCourseClient(): void {
  client = undefined;
}
