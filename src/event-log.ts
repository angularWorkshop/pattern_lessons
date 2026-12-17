import type { EventStorage, ProgressEvent, ProgressState } from './progress-events';

export interface EventLog {
  append(event: ProgressEvent): void;
  events(): ProgressEvent[];
  state(): ProgressState;
  stateAt(time: number): ProgressState;
}

// TODO: keep the events, save them to the storage and compute the state by replaying them.
export function createEventLog(storage: EventStorage): EventLog {
  void storage;
  throw new Error('Not implemented: createEventLog');
}
