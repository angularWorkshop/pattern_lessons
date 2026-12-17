import type { CourseCardModel, CourseSource } from './course-card';
import type { ApiCoursePage, ApiResponse, CoursesApi } from './courses-api';
import { toCourseCardModel } from './course-adapter';

function unwrap<T>(response: ApiResponse<T>): T {
  if (!response.ok) throw new Error(`Courses API error: ${response.error_code}`);
  return response.data;
}

export function createApiCourseSource(api: CoursesApi): CourseSource {
  return {
    async list() {
      const cards: CourseCardModel[] = [];
      let cursor: string | null = null;
      do {
        const page: ApiCoursePage = unwrap(await api.getCourses(cursor));
        cards.push(...page.items.map(toCourseCardModel));
        cursor = page.next_cursor;
      } while (cursor !== null);
      return cards;
    },
    async find(id) {
      const response = await api.getCourse(id);
      if (!response.ok && response.error_code === 'NOT_FOUND') return null;
      return toCourseCardModel(unwrap(response));
    },
  };
}
