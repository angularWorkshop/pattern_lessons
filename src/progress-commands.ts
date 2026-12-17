import type { Clock, ProgressCommand } from './progress-api';

export interface ProgressCommands {
  lessonOpened(lessonId: string): ProgressCommand;
  exerciseCompleted(lessonId: string, exerciseId: string): ProgressCommand;
}

// TODO: return a factory of progress commands. Every command is plain data
// with its own id and the time from the clock.
export function createProgressCommands(clock: Clock): ProgressCommands {
  void clock;
  throw new Error('Not implemented: createProgressCommands');
}
