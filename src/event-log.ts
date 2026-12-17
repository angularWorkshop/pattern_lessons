import { applyEvent, initialProgress } from './apply-event';
import type { EventStorage, ProgressEvent, ProgressState } from './progress-events';

export interface EventLog {
  append(event: ProgressEvent): void;
  events(): ProgressEvent[];
  state(): ProgressState;
  stateAt(time: number): ProgressState;
}

function load(storage: EventStorage): ProgressEvent[] {
  const json = storage.load();
  if (json === null) return [];
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) throw new Error('not an array');
    return parsed as ProgressEvent[];
  } catch {
    throw new Error('Saved event log is broken');
  }
}

export function createEventLog(storage: EventStorage): EventLog {
  const log = load(storage);
  const replay = (events: ProgressEvent[]) => events.reduce(applyEvent, initialProgress);

  return {
    append(event) {
      const last = log[log.length - 1];
      if (last && event.at < last.at) throw new Error('Event is older than the last one');
      log.push({ ...event });
      storage.save(JSON.stringify(log));
    },
    events: () => log.map((event) => ({ ...event })),
    state: () => replay(log),
    stateAt: (time) => replay(log.filter((event) => event.at <= time)),
  };
}
