import type { Clock, ProgressCommand } from './progress-api';

export interface ProgressCommands {
  lessonOpened(lessonId: string): ProgressCommand;
  exerciseCompleted(lessonId: string, exerciseId: string): ProgressCommand;
}

export function createProgressCommands(clock: Clock): ProgressCommands {
  let counter = 0;
  const nextId = () => `cmd-${++counter}`;

  return {
    lessonOpened(lessonId) {
      return { id: nextId(), kind: 'lesson-opened', lessonId, at: clock.now() };
    },
    exerciseCompleted(lessonId, exerciseId) {
      return { id: nextId(), kind: 'exercise-completed', lessonId, exerciseId, at: clock.now() };
    },
  };
}
