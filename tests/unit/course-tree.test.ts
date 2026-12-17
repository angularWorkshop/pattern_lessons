import { describe, expect, it } from 'vitest';
import type { CourseNode } from '../../src/course-node';
import { createExercise, createGroup } from '../../src/course-tree';
import { courseSummary } from '../../src/course-summary';

function patternsCourse(): CourseNode {
  return createGroup('Patterns', [
    createGroup('Creational', [
      createGroup('Factory', [createExercise('e1', 'Course card factory'), createExercise('e2', 'Payment providers')]),
      createGroup('Builder', [createExercise('e3', 'Dashboard builder')]),
    ]),
    createGroup('Structural', [
      createGroup('Proxy', [createExercise('e4', 'Access proxy'), createExercise('e5', 'Lazy proxy')]),
      createGroup('Composite', []),
    ]),
  ]);
}

describe('createExercise', () => {
  it('is one item, done when its id is in the set', () => {
    const exercise = createExercise('e1', 'Course card factory');

    expect(exercise.title).toBe('Course card factory');
    expect(exercise.progress(new Set())).toEqual({ done: 0, total: 1 });
    expect(exercise.progress(new Set(['e1']))).toEqual({ done: 1, total: 1 });
    expect(exercise.progress(new Set(['Course card factory']))).toEqual({ done: 0, total: 1 });
  });

  it('is its own next exercise until it is done', () => {
    const exercise = createExercise('e1', 'Course card factory');

    expect(exercise.firstUnfinished(new Set())).toEqual({ id: 'e1', title: 'Course card factory' });
    expect(exercise.firstUnfinished(new Set(['e1']))).toBeNull();
  });

  it('renders a checkbox line', () => {
    const exercise = createExercise('e1', 'Course card factory');

    expect(exercise.outline(new Set(), 1)).toEqual(['  [ ] Course card factory']);
    expect(exercise.outline(new Set(['e1']), 0)).toEqual(['[x] Course card factory']);
  });
});

describe('createGroup', () => {
  it('adds up exercises on every level', () => {
    expect(patternsCourse().progress(new Set(['e1', 'e4', 'e5']))).toEqual({ done: 3, total: 5 });
  });

  it('counts exercises, not the average of its parts', () => {
    const course = createGroup('Course', [
      createGroup('Intro', [createExercise('a', 'Hello')]),
      createGroup('Main', ['b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map((id) => createExercise(id, id))),
    ]);

    expect(course.progress(new Set(['a']))).toEqual({ done: 1, total: 10 });
    expect(courseSummary(course, new Set(['a']))).toBe('Course: 1/10 exercises, 10%. Next: b');
  });

  it('an empty group is 0 of 0 and changes nothing around it', () => {
    const empty = createGroup('Composite', []);

    expect(empty.progress(new Set())).toEqual({ done: 0, total: 0 });
    expect(empty.firstUnfinished(new Set())).toBeNull();
    expect(empty.outline(new Set(), 0)).toEqual(['Composite 0/0 (0%)']);
    expect(createGroup('Structural', [empty, createExercise('e4', 'Access proxy')]).progress(new Set(['e4']))).toEqual({
      done: 1,
      total: 1,
    });
  });

  it('finds the first unfinished exercise in course order', () => {
    const course = patternsCourse();

    expect(course.firstUnfinished(new Set())).toEqual({ id: 'e1', title: 'Course card factory' });
    expect(course.firstUnfinished(new Set(['e1', 'e2', 'e3']))).toEqual({ id: 'e4', title: 'Access proxy' });
    expect(course.firstUnfinished(new Set(['e1', 'e2', 'e4']))).toEqual({ id: 'e3', title: 'Dashboard builder' });
    expect(course.firstUnfinished(new Set(['e1', 'e2', 'e3', 'e4', 'e5']))).toBeNull();
  });

  it('renders the outline with progress on every group', () => {
    expect(patternsCourse().outline(new Set(['e1', 'e4']), 0)).toEqual([
      'Patterns 2/5 (40%)',
      '  Creational 1/3 (33%)',
      '    Factory 1/2 (50%)',
      '      [x] Course card factory',
      '      [ ] Payment providers',
      '    Builder 0/1 (0%)',
      '      [ ] Dashboard builder',
      '  Structural 1/2 (50%)',
      '    Proxy 1/2 (50%)',
      '      [x] Access proxy',
      '      [ ] Lazy proxy',
      '    Composite 0/0 (0%)',
    ]);
  });

  it('works with any CourseNode inside, without knowing its kind', () => {
    const quiz: CourseNode = {
      title: 'Final quiz',
      progress: (done) => ({ done: ['q1', 'q2', 'q3'].filter((id) => done.has(id)).length, total: 3 }),
      firstUnfinished: (done) => (done.has('q3') ? null : { id: 'q3', title: 'Final quiz' }),
      outline: (_done, depth) => [`${'  '.repeat(depth)}(quiz) Final quiz`],
    };
    const course = createGroup('Patterns', [createExercise('e1', 'Course card factory'), quiz]);

    expect(course.progress(new Set(['e1', 'q1']))).toEqual({ done: 2, total: 4 });
    expect(course.firstUnfinished(new Set(['e1']))).toEqual({ id: 'q3', title: 'Final quiz' });
    expect(course.outline(new Set(['e1', 'q1']), 0)).toEqual([
      'Patterns 2/4 (50%)',
      '  [x] Course card factory',
      '  (quiz) Final quiz',
    ]);
  });
});

describe('courseSummary', () => {
  it('shows the course percent and the next exercise, or that the course is complete', () => {
    const course = patternsCourse();

    expect(courseSummary(course, new Set(['e1', 'e2']))).toBe('Patterns: 2/5 exercises, 40%. Next: Dashboard builder');
    expect(courseSummary(course, new Set(['e1', 'e2', 'e3', 'e4', 'e5']))).toBe(
      'Patterns: 5/5 exercises, 100%. Course complete',
    );
  });
});
