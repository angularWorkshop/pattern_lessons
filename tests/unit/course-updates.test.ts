import { describe, expect, it } from 'vitest';
import { moveExercise, renameExercise } from '../../src/course-updates';
import { normalizeCourse } from '../../src/normalize';
import { courseTree } from './fixtures';

describe('renameExercise', () => {
  it('changes the title in one place and leaves everything else as the same objects', () => {
    const course = normalizeCourse(courseTree());

    const next = renameExercise(course, 'x2', 'Unsubscribe safely');

    expect(next.exercises.byId['x2']?.title).toBe('Unsubscribe safely');
    expect(course.exercises.byId['x2']?.title).toBe('Unsubscribe');
    expect(next.exercises.byId['x1']).toBe(course.exercises.byId['x1']);
    expect(next.topics).toBe(course.topics);
    expect(next.sections).toBe(course.sections);
    expect(renameExercise(next, 'x2', 'Unsubscribe safely')).toBe(next);
  });

  it('rejects an unknown exercise', () => {
    expect(() => renameExercise(normalizeCourse(courseTree()), 'nope', 'X')).toThrow('Unknown exercise: nope');
  });
});

describe('moveExercise', () => {
  it('moves an exercise to the end of another topic and updates both links', () => {
    const course = normalizeCourse(courseTree());

    const next = moveExercise(course, 'x1', 't3');

    expect(next.topics.byId['t1']?.exerciseIds).toEqual(['x2']);
    expect(next.topics.byId['t3']?.exerciseIds).toEqual(['x1']);
    expect(next.exercises.byId['x1']?.topicId).toBe('t3');
    expect(next.exercises.ids).toEqual(['x1', 'x2', 'x3']);
  });

  it('does not change the old course and keeps untouched topics as the same objects', () => {
    const course = normalizeCourse(courseTree());

    const next = moveExercise(course, 'x3', 't1');

    expect(course.topics.byId['t2']?.exerciseIds).toEqual(['x3']);
    expect(course.exercises.byId['x3']?.topicId).toBe('t2');
    expect(next.topics.byId['t1']?.exerciseIds).toEqual(['x1', 'x2', 'x3']);
    expect(next.topics.byId['t3']).toBe(course.topics.byId['t3']);
    expect(next.sections).toBe(course.sections);
  });

  it('returns the same course when the exercise is already in that topic', () => {
    const course = normalizeCourse(courseTree());

    expect(moveExercise(course, 'x1', 't1')).toBe(course);
  });

  it('rejects an unknown exercise or topic', () => {
    const course = normalizeCourse(courseTree());

    expect(() => moveExercise(course, 'nope', 't1')).toThrow('Unknown exercise: nope');
    expect(() => moveExercise(course, 'x1', 't9')).toThrow('Unknown topic: t9');
  });
});
