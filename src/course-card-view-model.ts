import type { Course, CourseCardViewModel, StudentProgress } from './course';

// TODO: build everything the course card shows from the course and the student progress,
// so that the template has nothing left to compute.
export function toCourseCardViewModel(course: Course, progress?: StudentProgress): CourseCardViewModel {
  void course;
  void progress;
  throw new Error('Not implemented: toCourseCardViewModel');
}
