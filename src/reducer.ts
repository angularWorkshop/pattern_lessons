import type { CourseProgress, DashboardAction, DashboardState } from './types';

export const initialState: DashboardState = {
  status: 'idle',
  error: null,
  courses: {},
  order: [],
  filter: 'all',
};

function updateCourse(
  state: DashboardState,
  courseId: string,
  change: (course: CourseProgress) => CourseProgress,
): DashboardState {
  const course = state.courses[courseId];
  if (!course) return state;
  const next = change(course);
  if (next === course) return state;
  return { ...state, courses: { ...state.courses, [courseId]: next } };
}

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'loadStarted':
      return { ...state, status: 'loading', error: null };
    case 'coursesLoaded': {
      const courses: Record<string, CourseProgress> = {};
      const order: string[] = [];
      for (const course of action.courses) {
        if (!(course.id in courses)) order.push(course.id);
        courses[course.id] = course;
      }
      return { ...state, status: 'ready', error: null, courses, order };
    }
    case 'loadFailed':
      return { ...state, status: 'error', error: action.error };
    case 'exerciseCompleted':
      return updateCourse(state, action.courseId, (course) =>
        course.completedExercises >= course.totalExercises
          ? course
          : { ...course, completedExercises: course.completedExercises + 1, lastActivityAt: action.at },
      );
    case 'exerciseReverted':
      return updateCourse(state, action.courseId, (course) =>
        course.completedExercises === 0
          ? course
          : { ...course, completedExercises: course.completedExercises - 1, lastActivityAt: action.lastActivityAt },
      );
    case 'coursePinned':
      return updateCourse(state, action.courseId, (course) =>
        course.pinned === action.pinned ? course : { ...course, pinned: action.pinned },
      );
    case 'filterChanged':
      return state.filter === action.filter ? state : { ...state, filter: action.filter };
    default: {
      const unknown: never = action;
      void unknown;
      return state;
    }
  }
}
