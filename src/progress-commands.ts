import type { ProgressCommands } from './progress-api';
import type { Clock, ProgressData, ProgressStore } from './progress-store';

function requireExercise(data: ProgressData, id: string): void {
  if (!data.exerciseIds.includes(id)) throw new Error(`Unknown exercise: ${id}`);
}

export function createProgressCommands(store: ProgressStore, clock: Clock): ProgressCommands {
  return {
    completeExercise(id) {
      const data = store.read();
      requireExercise(data, id);
      if (data.completed.includes(id)) return;
      store.write({ ...data, completed: [...data.completed, id] });
    },
    openExercise(id) {
      const data = store.read();
      requireExercise(data, id);
      store.write({ ...data, lastOpened: { id, at: clock.now() } });
    },
    resetCourse() {
      store.write({ ...store.read(), completed: [], lastOpened: null });
    },
  };
}
