import type { CourseProgress, DashboardAction, Filter } from './types';

export const actions = {
  loadStarted: (): DashboardAction => ({ type: 'loadStarted' }),
  coursesLoaded: (courses: CourseProgress[]): DashboardAction => ({ type: 'coursesLoaded', courses }),
  loadFailed: (error: string): DashboardAction => ({ type: 'loadFailed', error }),
  exerciseCompleted: (courseId: string, at: string): DashboardAction => ({ type: 'exerciseCompleted', courseId, at }),
  exerciseReverted: (courseId: string, lastActivityAt: string): DashboardAction => ({
    type: 'exerciseReverted',
    courseId,
    lastActivityAt,
  }),
  coursePinned: (courseId: string, pinned: boolean): DashboardAction => ({ type: 'coursePinned', courseId, pinned }),
  filterChanged: (filter: Filter): DashboardAction => ({ type: 'filterChanged', filter }),
};
