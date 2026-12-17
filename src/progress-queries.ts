import type { ProgressQueries } from './progress-api';
import type { ProgressStore } from './progress-store';

// TODO: queries answer questions about the progress and never change the store.
export function createProgressQueries(store: ProgressStore): ProgressQueries {
  void store;
  throw new Error('Not implemented: createProgressQueries');
}
