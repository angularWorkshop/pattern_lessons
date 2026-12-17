// What happened to the progress of a student. Events are facts in the past tense:
// they are only added to the log, never changed or removed.
export type ProgressEvent =
  | { type: 'ExerciseOpened'; exerciseId: string; at: number }
  | { type: 'ExerciseCompleted'; exerciseId: string; at: number }
  | { type: 'CourseReset'; at: number };

// The state is not stored: it is computed from the events.
export interface ProgressState {
  completed: string[];
  lastOpened: { exerciseId: string; at: number } | null;
}

// Where the log is saved between page loads, like localStorage.
export interface EventStorage {
  load(): string | null;
  save(json: string): void;
}

export function createMemoryStorage(initial: string | null = null): EventStorage & { saved: string | null } {
  const storage = {
    saved: initial,
    load: () => storage.saved,
    save(json: string) {
      storage.saved = json;
    },
  };
  return storage;
}
