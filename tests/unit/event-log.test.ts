import { describe, expect, it, vi } from 'vitest';
import { createEventLog } from '../../src/event-log';
import { createMemoryStorage, type ProgressEvent } from '../../src/progress-events';

const history: ProgressEvent[] = [
  { type: 'ExerciseOpened', exerciseId: 'x1', at: 10 },
  { type: 'ExerciseCompleted', exerciseId: 'x1', at: 20 },
  { type: 'ExerciseOpened', exerciseId: 'x2', at: 30 },
  { type: 'CourseReset', at: 40 },
  { type: 'ExerciseCompleted', exerciseId: 'x3', at: 50 },
];

describe('createEventLog', () => {
  it('starts empty when nothing is saved', () => {
    const log = createEventLog(createMemoryStorage());

    expect(log.events()).toEqual([]);
    expect(log.state()).toEqual({ completed: [], lastOpened: null });
  });

  it('computes the state by replaying every event in order', () => {
    const log = createEventLog(createMemoryStorage());

    for (const event of history.slice(0, 3)) log.append(event);

    expect(log.state()).toEqual({ completed: ['x1'], lastOpened: { exerciseId: 'x2', at: 30 } });
    for (const event of history.slice(3)) log.append(event);
    expect(log.state()).toEqual({ completed: ['x3'], lastOpened: null });
  });

  it('saves the whole log as JSON after every append', () => {
    const storage = createMemoryStorage();
    const save = vi.spyOn(storage, 'save');
    const log = createEventLog(storage);

    log.append(history[0]!);
    log.append(history[1]!);

    expect(save).toHaveBeenCalledTimes(2);
    expect(JSON.parse(storage.saved ?? 'null')).toEqual(history.slice(0, 2));
  });

  it('restores the same events and state in a new log after a page reload', () => {
    const storage = createMemoryStorage();
    const before = createEventLog(storage);
    for (const event of history.slice(0, 3)) before.append(event);

    const after = createEventLog(storage);

    expect(after.events()).toEqual(before.events());
    expect(after.state()).toEqual(before.state());
  });

  it('shows the state at any moment of the past', () => {
    const log = createEventLog(createMemoryStorage(JSON.stringify(history)));

    expect(log.stateAt(5)).toEqual({ completed: [], lastOpened: null });
    expect(log.stateAt(20)).toEqual({ completed: ['x1'], lastOpened: { exerciseId: 'x1', at: 10 } });
    expect(log.stateAt(45)).toEqual({ completed: [], lastOpened: null });
    expect(log.stateAt(100)).toEqual(log.state());
  });

  it('gives the same state on every replay and does not save while reading', () => {
    const storage = createMemoryStorage(JSON.stringify(history));
    const save = vi.spyOn(storage, 'save');
    const log = createEventLog(storage);

    expect(log.state()).toEqual(log.state());
    log.stateAt(25);
    expect(save).not.toHaveBeenCalled();
  });

  it('rejects an event older than the last one and does not save it', () => {
    const storage = createMemoryStorage();
    const log = createEventLog(storage);
    log.append(history[2]!);

    expect(() => log.append(history[0]!)).toThrow('Event is older than the last one');
    expect(log.events()).toEqual([history[2]]);
    expect(JSON.parse(storage.saved ?? 'null')).toEqual([history[2]]);
  });

  it('accepts an event with the same time as the last one', () => {
    const log = createEventLog(createMemoryStorage());
    log.append({ type: 'ExerciseOpened', exerciseId: 'x1', at: 10 });
    log.append({ type: 'ExerciseCompleted', exerciseId: 'x1', at: 10 });

    expect(log.state().completed).toEqual(['x1']);
  });

  it('keeps events away from outside changes', () => {
    const log = createEventLog(createMemoryStorage());
    const event = { type: 'ExerciseCompleted' as const, exerciseId: 'x1', at: 1 };
    log.append(event);

    event.exerciseId = 'changed';
    const copy = log.events();
    copy.pop();

    expect(log.events()).toEqual([{ type: 'ExerciseCompleted', exerciseId: 'x1', at: 1 }]);
  });

  it('refuses to start from a broken saved log', () => {
    expect(() => createEventLog(createMemoryStorage('{not json'))).toThrow('Saved event log is broken');
    expect(() => createEventLog(createMemoryStorage('{"a":1}'))).toThrow('Saved event log is broken');
  });
});
