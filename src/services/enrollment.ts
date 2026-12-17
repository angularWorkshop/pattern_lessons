import type { Clock, HttpClient } from '../infrastructure.js';
import type { CatalogService } from './catalog.js';

export interface EnrollmentService {
  enroll(courseId: string): Promise<void>;
}

export function createEnrollmentService(deps: { http: HttpClient; clock: Clock; catalog: CatalogService }): EnrollmentService {
  return {
    async enroll(courseId) {
      const courses = await deps.catalog.list();
      if (!courses.some((course) => course.id === courseId)) throw new Error(`Unknown course: ${courseId}`);
      await deps.http.post('/enrollments', { courseId, at: deps.clock.now().toISOString() });
    },
  };
}
