import type { CourseSource } from './course-card';
import type { CoursesApi } from './courses-api';
import { toCourseCardModel } from './course-adapter';

// TODO: give the catalog a CourseSource that reads courses from the API client.
// The catalog must not see cursors, ok/error_code answers or API field names.
export function createApiCourseSource(api: CoursesApi): CourseSource {
  return {
    async list() {
      throw new Error('Not implemented: list');
    },
    async find(id) {
      throw new Error('Not implemented: find');
    },
  };
}
