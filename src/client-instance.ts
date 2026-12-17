import { CourseClient } from './course-client.js';
import type { ClientConfig, Course } from './course.js';

// TODO: tests that pass on their own fail when run together. Find what one test leaves behind
// for the next one, here and in course-client.ts, and fix it.

let client: CourseClient | undefined;

const fallbackConfig: ClientConfig = {
  baseUrl: 'https://api.edutec.example',
  fetchCourse: async (url) => {
    const response = await fetch(url);
    return (await response.json()) as Course;
  },
};

export function initCourseClient(config: ClientConfig): CourseClient {
  if (!client) {
    client = new CourseClient(config);
  }
  return client;
}

export function getCourseClient(): CourseClient {
  if (!client) {
    client = new CourseClient(fallbackConfig);
  }
  return client;
}

export function resetCourseClient(): void {
  if (client) {
    client = new CourseClient(fallbackConfig);
  }
}
