// Commands change the progress and return nothing.
export interface ProgressCommands {
  completeExercise(id: string): void;
  openExercise(id: string): void;
  resetCourse(): void;
}

// Queries answer questions and never change anything.
export interface ProgressQueries {
  percent(): number;
  isCompleted(id: string): boolean;
  nextExercise(): string | null;
  lastOpened(): { id: string; at: number } | null;
}
