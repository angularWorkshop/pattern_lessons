import { describe, expect, it } from 'vitest';
import { selectActiveExercise, selectCourseProgress, selectNextExercise, selectOutline } from '../../src/selectors';
import { sampleState } from './state';

describe('selectActiveExercise', () => {
  it('finds the active exercise by id and gives null when there is none', () => {
    expect(selectActiveExercise(sampleState({ activeExerciseId: 'x3' }))?.title).toBe('Chat room');
    expect(selectActiveExercise(sampleState())).toBeNull();
    expect(selectActiveExercise(sampleState({ activeExerciseId: 'gone' }))).toBeNull();
  });
});

describe('selectCourseProgress', () => {
  it('counts completed exercises of this course only and rounds the percent', () => {
    expect(selectCourseProgress(sampleState({ completedIds: ['x1', 'x4', 'other-course'] }))).toEqual({
      completed: 2,
      total: 5,
      percent: 40,
    });
    expect(selectCourseProgress(sampleState({ completedIds: ['x1', 'x2', 'x3', 'x4'] })).percent).toBe(80);
  });

  it('rounds to the nearest percent and gives 0 percent for a course without exercises', () => {
    const state = sampleState({ completedIds: ['x1', 'x2'] });
    const three = { ...state, course: { ...state.course, exercises: { ...state.course.exercises, ids: ['x1', 'x2', 'x3'] } } };
    const empty = { ...state, course: { ...state.course, exercises: { byId: {}, ids: [] } } };

    expect(selectCourseProgress(three)).toEqual({ completed: 2, total: 3, percent: 67 });
    expect(selectCourseProgress(empty)).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it('returns the same object when only the active exercise changes', () => {
    const state = sampleState({ completedIds: ['x1'] });

    const first = selectCourseProgress(state);
    const second = selectCourseProgress({ ...state, activeExerciseId: 'x2' });

    expect(second).toBe(first);
    expect(selectCourseProgress({ ...state, completedIds: ['x1', 'x2'] })).not.toBe(first);
  });
});

describe('selectOutline', () => {
  it('builds the tree for the screen with progress per topic, done and active marks', () => {
    const outline = selectOutline(sampleState({ completedIds: ['x2', 'x4'], activeExerciseId: 'x3' }));

    expect(outline.map((s) => [s.id, s.topics.map((t) => t.id)])).toEqual([
      ['s1', ['t1', 't2']],
      ['s2', ['t3']],
    ]);
    expect(outline[0]?.topics[0]).toEqual({
      id: 't1',
      title: 'Observer',
      completed: 1,
      total: 2,
      exercises: [
        { id: 'x1', title: 'Subscribe', done: false, active: false },
        { id: 'x2', title: 'Unsubscribe', done: true, active: false },
      ],
    });
    expect(outline[0]?.topics[1]?.exercises[0]).toEqual({ id: 'x3', title: 'Chat room', done: false, active: true });
    expect(outline[1]?.topics[0]?.exercises.map((e) => e.id)).toEqual(['x4', 'x5']);
  });

  it('keeps the same tree for the same state and rebuilds it when the active exercise changes', () => {
    const state = sampleState({ activeExerciseId: 'x1' });

    const first = selectOutline(state);
    expect(selectOutline({ ...state })).toBe(first);
    expect(selectOutline({ ...state, activeExerciseId: 'x2' })).not.toBe(first);
  });
});

describe('selectNextExercise', () => {
  it('picks the first unfinished exercise after the active one in course order', () => {
    const state = sampleState({ completedIds: ['x4'], activeExerciseId: 'x3' });

    expect(selectNextExercise(state)?.id).toBe('x5');
  });

  it('starts from the beginning of the course when nothing is active or nothing is left after it', () => {
    expect(selectNextExercise(sampleState())?.id).toBe('x1');
    expect(selectNextExercise(sampleState({ completedIds: ['x1'], activeExerciseId: 'x5' }))?.id).toBe('x2');
  });

  it('gives null when every exercise is done', () => {
    expect(selectNextExercise(sampleState({ completedIds: ['x1', 'x2', 'x3', 'x4', 'x5'], activeExerciseId: 'x2' }))).toBeNull();
  });
});
