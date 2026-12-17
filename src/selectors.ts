import type { CourseProgress, DashboardState, Filter } from './types';

export function selectCourse(state: DashboardState, courseId: string): CourseProgress | undefined {
  return state.courses[courseId];
}

export function isCompleted(course: CourseProgress): boolean {
  return course.completedExercises >= course.totalExercises;
}

function matches(course: CourseProgress, filter: Filter): boolean {
  if (filter === 'completed') return isCompleted(course);
  if (filter === 'in-progress') return !isCompleted(course);
  return true;
}

let lastCourses: DashboardState['courses'] | null = null;
let lastOrder: DashboardState['order'] | null = null;
let lastFilter: Filter | null = null;
let lastResult: CourseProgress[] = [];

export function selectVisibleCourses(state: DashboardState): CourseProgress[] {
  if (state.courses === lastCourses && state.order === lastOrder && state.filter === lastFilter) {
    return lastResult;
  }
  const list = state.order
    .map((id) => state.courses[id])
    .filter((course): course is CourseProgress => course !== undefined && matches(course, state.filter));
  list.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    if (a.lastActivityAt === b.lastActivityAt) return 0;
    return a.lastActivityAt > b.lastActivityAt ? -1 : 1;
  });
  lastCourses = state.courses;
  lastOrder = state.order;
  lastFilter = state.filter;
  lastResult = list;
  return list;
}

export function selectTotals(state: DashboardState): { all: number; inProgress: number; completed: number } {
  let completed = 0;
  for (const id of state.order) {
    const course = state.courses[id];
    if (course && isCompleted(course)) completed += 1;
  }
  return { all: state.order.length, inProgress: state.order.length - completed, completed };
}
