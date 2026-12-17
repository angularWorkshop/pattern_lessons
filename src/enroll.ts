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

// TODO: enroll a student using only the ports from deps: no fetch, no storage, no new Date().
export function createEnrollInCourse(deps: EnrollDeps): EnrollInCourse {
  throw new Error(`Not implemented: createEnrollInCourse (${Object.keys(deps).join(', ')})`);
}
