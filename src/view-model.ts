import type { CourseCardView, CourseProgress, DashboardState, DashboardView } from './types';

// TODO: everything the course card shows, already formatted.
export function toCourseCard(course: CourseProgress): CourseCardView {
  throw new Error(`Not implemented: toCourseCard (${course.id})`);
}

// TODO: the whole dashboard screen built from state with the selectors.
export function toDashboardView(state: DashboardState): DashboardView {
  throw new Error(`Not implemented: toDashboardView (${state.status})`);
}
