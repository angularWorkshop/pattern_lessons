import type { ProgressCommands } from './progress-api';
import type { Clock, ProgressStore } from './progress-store';

// TODO: commands change the progress in the store and return nothing.
export function createProgressCommands(store: ProgressStore, clock: Clock): ProgressCommands {
  void store;
  void clock;
  throw new Error('Not implemented: createProgressCommands');
}
