import type { CourseProgress, DashboardState } from './types';

export function isCompleted(course: CourseProgress): boolean {
  return course.completedExercises >= course.totalExercises;
}

export function selectCourse(state: DashboardState, courseId: string): CourseProgress | undefined {
  throw new Error(`Not implemented: selectCourse (${courseId}, ${state.status})`);
}

// TODO: courses of the current filter, pinned first, then the latest activity.
// While courses, order and filter are the same objects, return the same array as last time.
export function selectVisibleCourses(state: DashboardState): CourseProgress[] {
  throw new Error(`Not implemented: selectVisibleCourses (${state.filter})`);
}

export function selectTotals(state: DashboardState): { all: number; inProgress: number; completed: number } {
  throw new Error(`Not implemented: selectTotals (${state.status})`);
}
