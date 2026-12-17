import type { Clock, CourseRepository, Enrollment, EnrollmentStore } from './ports';

export type EnrollResult =
  | { ok: true; enrollment: Enrollment }
  | { ok: false; reason: 'course-not-found' | 'already-enrolled' };

export interface EnrollDeps {
  courses: CourseRepository;
  enrollments: EnrollmentStore;
  clock: Clock;
}

export type EnrollInCourse = (studentId: string, courseId: string) => Promise<EnrollResult>;

export function createEnrollInCourse({ courses, enrollments, clock }: EnrollDeps): EnrollInCourse {
  return async (studentId, courseId) => {
    const course = await courses.getById(courseId);
    if (!course) return { ok: false, reason: 'course-not-found' };
    if (await enrollments.has(studentId, courseId)) return { ok: false, reason: 'already-enrolled' };
    const enrollment: Enrollment = { studentId, courseId, enrolledAt: clock.now().toISOString() };
    await enrollments.add(enrollment);
    return { ok: true, enrollment };
  };
}
