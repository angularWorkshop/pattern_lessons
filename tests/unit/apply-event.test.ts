import { describe, expect, it } from 'vitest';
import { applyEvent, initialProgress } from '../../src/apply-event';
import type { ProgressEvent, ProgressState } from '../../src/progress-events';

describe('applyEvent', () => {
  it('starts with nothing completed and nothing opened', () => {
    expect(initialProgress).toEqual({ completed: [], lastOpened: null });
  });

  it('adds a completed exercise once and returns the same state for a repeat', () => {
    const once = applyEvent(initialProgress, { type: 'ExerciseCompleted', exerciseId: 'x1', at: 1 });
    const twice = applyEvent(once, { type: 'ExerciseCompleted', exerciseId: 'x1', at: 2 });

    expect(once.completed).toEqual(['x1']);
    expect(twice).toBe(once);
  });

  it('remembers the last opened exercise and its time', () => {
    const state = applyEvent(initialProgress, { type: 'ExerciseOpened', exerciseId: 'x2', at: 30 });

    expect(state.lastOpened).toEqual({ exerciseId: 'x2', at: 30 });
  });

  it('forgets everything on a course reset', () => {
    const state: ProgressState = { completed: ['x1', 'x2'], lastOpened: { exerciseId: 'x2', at: 5 } };

    expect(applyEvent(state, { type: 'CourseReset', at: 9 })).toEqual({ completed: [], lastOpened: null });
  });

  it('does not change the state it got and ignores an unknown event', () => {
    const state: ProgressState = { completed: ['x1'], lastOpened: null };
    const before = structuredClone(state);

    applyEvent(state, { type: 'ExerciseCompleted', exerciseId: 'x2', at: 1 });
    applyEvent(state, { type: 'ExerciseOpened', exerciseId: 'x2', at: 1 });

    expect(state).toEqual(before);
    expect(applyEvent(state, { type: 'LessonRated', at: 1 } as unknown as ProgressEvent)).toBe(state);
  });
});
