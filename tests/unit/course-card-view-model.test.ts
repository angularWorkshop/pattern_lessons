import { describe, expect, it } from 'vitest';
import type { Course } from '../../src/course';
import { renderCourseCard } from '../../src/course-card-template';
import { toCourseCardViewModel } from '../../src/course-card-view-model';

function course(overrides: Partial<Course> = {}): Course {
  return {
    id: 'patterns',
    title: 'Design Patterns',
    level: 'intermediate',
    priceCents: 2900,
    currency: 'USD',
    lessons: [
      { id: 'l1', durationMinutes: 30 },
      { id: 'l2', durationMinutes: 45 },
      { id: 'l3', durationMinutes: 20 },
      { id: 'l4', durationMinutes: 25 },
    ],
    tags: ['typescript', 'architecture'],
    ...overrides,
  };
}

describe('toCourseCardViewModel', () => {
  it('turns a course without progress into ready card values', () => {
    expect(toCourseCardViewModel(course())).toEqual({
      id: 'patterns',
      title: 'Design Patterns',
      levelLabel: 'Intermediate',
      price: '$29.00',
      duration: '2 h',
      lessonCount: '4 lessons',
      tags: ['typescript', 'architecture'],
      progress: null,
      action: 'Start',
    });
  });

  it('labels every level', () => {
    expect(toCourseCardViewModel(course({ level: 'beginner' })).levelLabel).toBe('Beginner');
    expect(toCourseCardViewModel(course({ level: 'advanced' })).levelLabel).toBe('Advanced');
  });

  it('shows progress and Continue when part of the lessons is done', () => {
    const card = toCourseCardViewModel(course(), { completedLessonIds: ['l1', 'l3', 'l4'] });

    expect(card.progress).toEqual({ percent: 75, label: '3 of 4 lessons' });
    expect(card.action).toBe('Continue');
  });

  it('rounds the percent and offers Review when every lesson is done', () => {
    const three = course({ lessons: [{ id: 'a', durationMinutes: 10 }, { id: 'b', durationMinutes: 10 }, { id: 'c', durationMinutes: 10 }] });

    expect(toCourseCardViewModel(three, { completedLessonIds: ['a', 'b'] }).progress?.percent).toBe(67);
    const done = toCourseCardViewModel(three, { completedLessonIds: ['a', 'b', 'c'] });
    expect(done.progress).toEqual({ percent: 100, label: '3 of 3 lessons' });
    expect(done.action).toBe('Review');
  });

  it('ignores completed ids of lessons from other courses', () => {
    const card = toCourseCardViewModel(course(), { completedLessonIds: ['other-1', 'other-2'] });

    expect(card.progress).toBeNull();
    expect(card.action).toBe('Start');
  });

  it('handles a free course with one lesson and an empty course', () => {
    const one = toCourseCardViewModel(course({ priceCents: null, lessons: [{ id: 'x', durationMinutes: 50 }] }));
    expect([one.price, one.lessonCount, one.duration]).toEqual(['Free', '1 lesson', '50 min']);

    const empty = toCourseCardViewModel(course({ lessons: [] }), { completedLessonIds: [] });
    expect([empty.lessonCount, empty.duration, empty.action]).toEqual(['0 lessons', '0 min', 'Start']);
    expect(empty.progress).toBeNull();
  });

  it('shows three tags and the number of the hidden ones', () => {
    const card = toCourseCardViewModel(course({ tags: ['ts', 'oop', 'fp', 'testing', 'ui'] }));

    expect(card.tags).toEqual(['ts', 'oop', 'fp', '+2']);
  });

  it('does not change the course and does not share its arrays', () => {
    const source = course({ tags: ['a', 'b'] });
    const snapshot = structuredClone(source);

    const card = toCourseCardViewModel(source, { completedLessonIds: ['l1'] });
    card.tags.push('changed');

    expect(source).toEqual(snapshot);
  });

  it('is plain data that survives a JSON round trip', () => {
    const card = toCourseCardViewModel(course(), { completedLessonIds: ['l2'] });

    expect(JSON.parse(JSON.stringify(card))).toEqual(card);
  });

  it('gives the template everything it needs', () => {
    const card = toCourseCardViewModel(course({ level: 'beginner', tags: ['ts', 'oop', 'fp', 'ui'] }), {
      completedLessonIds: ['l1'],
    });

    expect(renderCourseCard(card)).toBe(
      '[Beginner] Design Patterns | 4 lessons, 2 h | $29.00 | 1 of 4 lessons (25%) | ts oop fp +1 | <Continue>',
    );
  });
});
