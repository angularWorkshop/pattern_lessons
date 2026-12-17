import { describe, expect, it } from 'vitest';
import { courseProgress, nextExercise, validateCourse } from '../../src/course';
import { aCourse } from '../../src/testing/course-builder';
import { courses } from '../../src/testing/course-mother';

describe('aCourse builder', () => {
  it('builds a valid course from defaults: one section with one exercise to do', () => {
    const course = aCourse().build();
    expect(() => validateCourse(course)).not.toThrow();
    expect(course).toEqual({
      id: 'course-1',
      title: 'Test course',
      sections: [
        { id: 's1', title: 'Section s1', exercises: [{ id: 'e1', title: 'Exercise e1', status: 'todo', score: null }] },
      ],
    });
  });

  it('changes only what the test names', () => {
    const course = aCourse().withId('patterns').withTitle('Design Patterns').build();
    expect(course.id).toBe('patterns');
    expect(course.title).toBe('Design Patterns');
    expect(course.sections).toEqual(aCourse().build().sections);
  });

  it('gives every section and exercise its own id across the whole course', () => {
    const course = aCourse()
      .withSection((s) => s.withExercises(2))
      .withSection((s) => s.withTitle('Behavioral').withExercises(3))
      .withSection()
      .build();
    expect(course.sections.map((s) => s.id)).toEqual(['s1', 's2', 's3']);
    expect(course.sections[1]?.title).toBe('Behavioral');
    expect(course.sections.flatMap((s) => s.exercises.map((e) => e.id))).toEqual(['e1', 'e2', 'e3', 'e4', 'e5', 'e6']);
    expect(() => validateCourse(course)).not.toThrow();
  });

  it('sets the state of an exercise in a valid way', () => {
    const course = aCourse()
      .withSection((s) =>
        s
          .withExercise((e) => e.done())
          .withExercise((e) => e.done(75).withTitle('Strategy'))
          .withExercise((e) => e.skipped())
          .withExercise((e) => e.withId('quiz')),
      )
      .build();
    expect(course.sections[0]?.exercises).toEqual([
      { id: 'e1', title: 'Exercise e1', status: 'done', score: 100 },
      { id: 'e2', title: 'Strategy', status: 'done', score: 75 },
      { id: 'e3', title: 'Exercise e3', status: 'skipped', score: null },
      { id: 'quiz', title: 'Exercise quiz', status: 'todo', score: null },
    ]);
    expect(() => validateCourse(course)).not.toThrow();
    const changedMind = aCourse().withSection((s) => s.withExercise((e) => e.done(50).skipped())).build();
    expect(changedMind.sections[0]?.exercises[0]).toMatchObject({ status: 'skipped', score: null });
  });

  it('every step returns a new builder, so a base builder can be shared', () => {
    const base = aCourse().withTitle('Shared');
    const renamed = base.withTitle('Other');
    expect(base.build().title).toBe('Shared');
    expect(renamed.build().title).toBe('Other');
    const withTwo = base.withSection().withSection();
    expect(base.build().sections).toHaveLength(1);
    expect(withTwo.build().sections).toHaveLength(2);
    const done = base.withSection((s) => s.withExercise((e) => e.done()));
    expect(base.build().sections[0]?.exercises[0]?.status).toBe('todo');
    expect(done.build().sections[0]?.exercises[0]?.status).toBe('done');
  });

  it('each build is a fresh object with the same ids', () => {
    const builder = aCourse().withSection((s) => s.withExercises(2));
    const first = builder.build();
    const second = builder.build();
    expect(second).toEqual(first);
    expect(second).not.toBe(first);
    first.sections[0]!.exercises[0]!.status = 'done';
    first.sections.push({ id: 'x', title: 'x', exercises: [] });
    expect(builder.build()).toEqual(second);
  });

  it('makes progress tests short and readable', () => {
    const course = aCourse()
      .withSection((s) => s.withExercise((e) => e.done()).withExercise((e) => e.skipped()))
      .withSection((s) => s.withExercise().withExercise((e) => e.withTitle('Command')))
      .build();
    expect(courseProgress(course)).toEqual({ done: 1, total: 3, percent: 33 });
    expect(nextExercise(course)?.id).toBe('e3');
  });
});

describe('course mother', () => {
  it('gives named, valid courses for common situations', () => {
    expect(courseProgress(courses.notStarted())).toEqual({ done: 0, total: 4, percent: 0 });
    expect(courseProgress(courses.halfDone())).toEqual({ done: 2, total: 4, percent: 50 });
    expect(courseProgress(courses.completed())).toEqual({ done: 3, total: 3, percent: 100 });
    expect(nextExercise(courses.completed())).toBeNull();
    expect(nextExercise(courses.halfDone())?.id).toBe('e3');
  });

  it('returns a new course on every call', () => {
    const one = courses.halfDone();
    one.sections[0]!.exercises[0]!.status = 'todo';
    expect(courses.halfDone()).not.toBe(one);
    expect(courses.halfDone().sections[0]?.exercises[0]?.status).toBe('done');
  });
});
