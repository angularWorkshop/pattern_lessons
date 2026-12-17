import type { ProgressQueries } from './progress-api';
import type { ProgressStore } from './progress-store';

export function createProgressQueries(store: ProgressStore): ProgressQueries {
  return {
    percent() {
      const { exerciseIds, completed } = store.read();
      if (exerciseIds.length === 0) return 0;
      const done = exerciseIds.filter((id) => completed.includes(id)).length;
      return Math.round((done / exerciseIds.length) * 100);
    },
    isCompleted(id) {
      return store.read().completed.includes(id);
    },
    nextExercise() {
      const { exerciseIds, completed } = store.read();
      return exerciseIds.find((id) => !completed.includes(id)) ?? null;
    },
    lastOpened() {
      const opened = store.read().lastOpened;
      return opened ? { ...opened } : null;
    },
  };
}
