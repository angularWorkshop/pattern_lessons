import type { Store } from './store';
import type { CourseProgress, DashboardAction, DashboardState } from './types';

export interface DashboardApi {
  fetchCourses(signal: AbortSignal): Promise<CourseProgress[]>;
  completeExercise(courseId: string): Promise<void>;
  uncompleteExercise(courseId: string): Promise<void>;
}

export type DashboardStore = Store<DashboardState, DashboardAction>;
