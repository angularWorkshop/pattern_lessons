import type { CourseCatalog } from '../application/ports';
import type { Course } from '../domain/course';
import type { FetchFn } from './http';

// TODO: implement the CourseCatalog port on top of the course REST API (see the DTO in ./http).
// The use cases must not learn anything about URLs, status codes or snake_case fields.
export function createRestCourseCatalog(fetchFn: FetchFn, apiUrl: string): CourseCatalog {
  return {
    async getCourse(courseId: string): Promise<Course | null> {
      throw new Error('Not implemented: createRestCourseCatalog');
    },
  };
}
