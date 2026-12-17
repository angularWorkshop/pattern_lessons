import type { CourseCatalog } from '../application/ports';
import type { Course } from '../domain/course';
import type { CourseDto, FetchFn } from './http';

function toCourse(dto: CourseDto): Course {
  return {
    id: dto.course_id,
    title: dto.course_title,
    lessons: dto.lessons.map((lesson) => ({
      id: lesson.lesson_id,
      title: lesson.lesson_title,
      exerciseIds: [...lesson.exercise_ids],
    })),
  };
}

export function createRestCourseCatalog(fetchFn: FetchFn, apiUrl: string): CourseCatalog {
  const base = apiUrl.replace(/\/+$/, '');
  return {
    async getCourse(courseId: string): Promise<Course | null> {
      const response = await fetchFn(`${base}/courses/${encodeURIComponent(courseId)}`);
      if (response.status === 404) return null;
      if (!response.ok) {
        throw new Error(`Course API responded with ${response.status}`);
      }
      return toCourse((await response.json()) as CourseDto);
    },
  };
}
