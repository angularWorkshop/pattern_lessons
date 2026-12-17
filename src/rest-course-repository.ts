import type { CourseRepository } from './course-repository';
import type { FetchFn } from './http';

// TODO: the REST adapter for the CourseRepository port.
// Everything about URLs, HTTP statuses and the server DTO lives here.
export function createRestCourseRepository(fetchFn: FetchFn, baseUrl: string): CourseRepository {
  throw new Error(`Not implemented: createRestCourseRepository (${baseUrl}, ${typeof fetchFn})`);
}
