import { actions } from './actions';
import type { DashboardApi, DashboardStore } from './api';
import { isCompleted, selectCourse } from './selectors';

export interface ProgressSync {
  complete(courseId: string, at: string): Promise<boolean>;
  undo(): Promise<boolean>;
  canUndo(): boolean;
}

interface Done {
  courseId: string;
  at: string;
  previousActivityAt: string;
}

export function createProgressSync(store: DashboardStore, api: DashboardApi): ProgressSync {
  const done: Done[] = [];

  return {
    async complete(courseId, at) {
      const course = selectCourse(store.getState(), courseId);
      if (!course || isCompleted(course)) return false;
      const previousActivityAt = course.lastActivityAt;
      store.dispatch(actions.exerciseCompleted(courseId, at));
      try {
        await api.completeExercise(courseId);
      } catch {
        store.dispatch(actions.exerciseReverted(courseId, previousActivityAt));
        return false;
      }
      done.push({ courseId, at, previousActivityAt });
      return true;
    },

    async undo() {
      const last = done.pop();
      if (!last) return false;
      store.dispatch(actions.exerciseReverted(last.courseId, last.previousActivityAt));
      try {
        await api.uncompleteExercise(last.courseId);
      } catch {
        store.dispatch(actions.exerciseCompleted(last.courseId, last.at));
        done.push(last);
        return false;
      }
      return true;
    },

    canUndo() {
      return done.length > 0;
    },
  };
}
