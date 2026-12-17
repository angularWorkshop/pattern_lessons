import type { Course } from '../domain/course';

export function createInMemoryCatalog(courses: Course[]) {
  const byId = new Map(courses.map((course) => [course.id, structuredClone(course)]));
  return {
    async getCourse(courseId: string): Promise<Course | null> {
      const course = byId.get(courseId);
      return course ? structuredClone(course) : null;
    },
  };
}
