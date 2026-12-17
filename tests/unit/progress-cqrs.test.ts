import { describe, expect, it, vi } from 'vitest';
import { createProgressCommands } from '../../src/progress-commands';
import { createProgressQueries } from '../../src/progress-queries';
import { createMemoryStore, type ProgressData } from '../../src/progress-store';

function setup(changes: Partial<ProgressData> = {}) {
  const store = createMemoryStore({ exerciseIds: ['a', 'b', 'c'], completed: [], lastOpened: null, ...changes });
  const write = vi.spyOn(store, 'write');
  const clock = { now: () => 5000 };
  return { store, write, commands: createProgressCommands(store, clock), queries: createProgressQueries(store) };
}

describe('progress commands', () => {
  it('complete an exercise, write once and return nothing', () => {
    const { store, write, commands } = setup();

    const result = commands.completeExercise('b');

    expect(result).toBeUndefined();
    expect(write).toHaveBeenCalledTimes(1);
    expect(store.read().completed).toEqual(['b']);
  });

  it('do not write again for an exercise that is already completed', () => {
    const { write, commands } = setup({ completed: ['a'] });

    commands.completeExercise('a');

    expect(write).not.toHaveBeenCalled();
  });

  it('reject an unknown exercise without writing anything', () => {
    const { write, commands } = setup();

    expect(() => commands.completeExercise('zzz')).toThrow('Unknown exercise: zzz');
    expect(() => commands.openExercise('zzz')).toThrow('Unknown exercise: zzz');
    expect(write).not.toHaveBeenCalled();
  });

  it('remember the opened exercise with the time from the clock', () => {
    const { store, commands } = setup();

    expect(commands.openExercise('c')).toBeUndefined();

    expect(store.read().lastOpened).toEqual({ id: 'c', at: 5000 });
  });

  it('reset clears completed exercises and the last opened one', () => {
    const { store, commands } = setup({ completed: ['a', 'b'], lastOpened: { id: 'b', at: 1 } });

    expect(commands.resetCourse()).toBeUndefined();

    expect(store.read()).toEqual({ exerciseIds: ['a', 'b', 'c'], completed: [], lastOpened: null });
  });

  it('never change the data object they read, they write a new one', () => {
    const { store, commands } = setup({ completed: ['a'] });
    const before = store.read();

    commands.completeExercise('b');
    commands.openExercise('a');

    expect(before).toEqual({ exerciseIds: ['a', 'b', 'c'], completed: ['a'], lastOpened: null });
  });
});

describe('progress queries', () => {
  it('answer percent, completion and the next exercise in course order', () => {
    const { queries } = setup({ completed: ['a', 'c'] });

    expect(queries.percent()).toBe(67);
    expect(queries.isCompleted('a')).toBe(true);
    expect(queries.isCompleted('b')).toBe(false);
    expect(queries.nextExercise()).toBe('b');
  });

  it('count only exercises of the course and give 0 percent for an empty course', () => {
    expect(setup({ completed: ['a', 'old-1', 'old-2'] }).queries.percent()).toBe(33);
    expect(setup({ exerciseIds: [], completed: ['x'] }).queries.percent()).toBe(0);
  });

  it('give null when everything is done or nothing was opened', () => {
    const { queries } = setup({ completed: ['a', 'b', 'c'] });

    expect(queries.nextExercise()).toBeNull();
    expect(queries.lastOpened()).toBeNull();
  });

  it('never write, however many times they are asked', () => {
    const { store, write, queries } = setup({ completed: ['a', 'stale'], lastOpened: { id: 'a', at: 10 } });
    const before = structuredClone(store.read());

    for (let i = 0; i < 3; i++) {
      queries.percent();
      queries.nextExercise();
      queries.isCompleted('a');
      queries.lastOpened();
    }

    expect(write).not.toHaveBeenCalled();
    expect(store.read()).toEqual(before);
  });

  it('return a copy of the last opened exercise, so the caller cannot change the store', () => {
    const { store, queries } = setup({ lastOpened: { id: 'a', at: 10 } });

    const opened = queries.lastOpened();
    if (opened) opened.id = 'hacked';

    expect(store.read().lastOpened).toEqual({ id: 'a', at: 10 });
  });

  it('see the result of a command on the next question', () => {
    const { commands, queries } = setup();

    expect(queries.nextExercise()).toBe('a');
    commands.completeExercise('a');
    commands.openExercise('c');

    expect(queries.nextExercise()).toBe('b');
    expect(queries.percent()).toBe(33);
    expect(queries.lastOpened()).toEqual({ id: 'c', at: 5000 });
  });
});
