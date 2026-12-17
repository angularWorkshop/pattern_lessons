import type { CourseProgress, DashboardAction, Filter } from './types';

// TODO: each creator returns a plain action object from the DashboardAction union.
export const actions = {
  loadStarted: (): DashboardAction => {
    throw new Error('Not implemented: loadStarted');
  },
  coursesLoaded: (courses: CourseProgress[]): DashboardAction => {
    throw new Error(`Not implemented: coursesLoaded (${courses.length})`);
  },
  loadFailed: (error: string): DashboardAction => {
    throw new Error(`Not implemented: loadFailed (${error})`);
  },
  exerciseCompleted: (courseId: string, at: string): DashboardAction => {
    throw new Error(`Not implemented: exerciseCompleted (${courseId}, ${at})`);
  },
  coursePinned: (courseId: string, pinned: boolean): DashboardAction => {
    throw new Error(`Not implemented: coursePinned (${courseId}, ${pinned})`);
  },
  filterChanged: (filter: Filter): DashboardAction => {
    throw new Error(`Not implemented: filterChanged (${filter})`);
  },
};
