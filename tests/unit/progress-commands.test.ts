import { describe, expect, it } from 'vitest';
import { createProgressCommands } from '../../src/progress-commands';

function fixedClock(time: number) {
  return { now: () => time };
}

describe('createProgressCommands', () => {
  it('builds commands as plain data with sequential ids and the clock time', () => {
    const commands = createProgressCommands(fixedClock(1700));

    const opened = commands.lessonOpened('lesson-1');
    const completed = commands.exerciseCompleted('lesson-1', 'ex-2');

    expect(opened).toEqual({ id: 'cmd-1', kind: 'lesson-opened', lessonId: 'lesson-1', at: 1700 });
    expect(completed).toEqual({
      id: 'cmd-2',
      kind: 'exercise-completed',
      lessonId: 'lesson-1',
      exerciseId: 'ex-2',
      at: 1700,
    });
  });

  it('survives a JSON round trip unchanged', () => {
    const commands = createProgressCommands(fixedClock(42));
    const command = commands.exerciseCompleted('lesson-3', 'ex-1');

    expect(JSON.parse(JSON.stringify(command))).toEqual(command);
  });

  it('keeps the id counters of two factories apart', () => {
    const first = createProgressCommands(fixedClock(1));
    const second = createProgressCommands(fixedClock(2));

    first.lessonOpened('a');
    first.lessonOpened('b');

    expect(second.lessonOpened('c')).toEqual({ id: 'cmd-1', kind: 'lesson-opened', lessonId: 'c', at: 2 });
  });
});
