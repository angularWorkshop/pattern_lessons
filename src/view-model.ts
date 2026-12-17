import { isCompleted, selectTotals, selectVisibleCourses } from './selectors';
import type { CourseCardView, CourseProgress, DashboardState, DashboardView, Filter } from './types';

const FILTER_LABELS: Array<[Filter, string]> = [
  ['all', 'All'],
  ['in-progress', 'In progress'],
  ['completed', 'Completed'],
];

export function toCourseCard(course: CourseProgress): CourseCardView {
  const badge =
    course.completedExercises === 0 ? 'Not started' : isCompleted(course) ? 'Completed' : 'In progress';
  return {
    id: course.id,
    title: course.title,
    percent: Math.round((course.completedExercises / course.totalExercises) * 100),
    progress: `${course.completedExercises} / ${course.totalExercises} exercises`,
    badge,
    pinned: course.pinned,
  };
}

export function toDashboardView(state: DashboardState): DashboardView {
  const totals = selectTotals(state);
  const visible = selectVisibleCourses(state);
  const counts: Record<Filter, number> = {
    all: totals.all,
    'in-progress': totals.inProgress,
    completed: totals.completed,
  };

  let status: DashboardView['status'];
  let message: string | null = null;
  if (state.status === 'error') {
    status = 'error';
    message = state.error;
  } else if (totals.all === 0) {
    status = state.status === 'ready' ? 'empty' : 'loading';
    if (status === 'empty') message = 'No courses yet';
  } else if (visible.length === 0) {
    status = 'empty';
    message = 'No courses match the filter';
  } else {
    status = 'ready';
  }

  return {
    status,
    message,
    summary: `${totals.completed} of ${totals.all} courses completed`,
    filters: FILTER_LABELS.map(([value, label]) => ({
      value,
      label,
      count: counts[value],
      active: value === state.filter,
    })),
    cards: visible.map(toCourseCard),
  };
}
