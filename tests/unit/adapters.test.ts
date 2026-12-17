import { describe, expect, it } from 'vitest';
import { courseFromV1 } from '../../src/adapters/course-v1';
import { courseFromV2 } from '../../src/adapters/course-v2';
import { v1Course, v2Course } from './fixtures';

describe('courseFromV1', () => {
  it('turns the old API course into a CourseCard', () => {
    expect(courseFromV1(v1Course)).toEqual({
      id: '42',
      title: 'Design Patterns',
      lessons: 94,
      durationMinutes: 750,
      price: { amount: 49, currency: 'EUR' },
      level: 'intermediate',
    });
  });

  it('reads durations with only hours or only minutes, a free course and the default currency', () => {
    expect(courseFromV1({ ...v1Course, duration: '3h' }).durationMinutes).toBe(180);
    expect(courseFromV1({ ...v1Course, duration: '45m' }).durationMinutes).toBe(45);
    expect(courseFromV1({ ...v1Course, price_cents: null }).price).toBeNull();

    const { currency: _currency, ...withoutCurrency } = v1Course;
    expect(courseFromV1(withoutCurrency).price).toEqual({ amount: 49, currency: 'USD' });
  });

  it('rejects a duration or a difficulty it cannot read', () => {
    expect(() => courseFromV1({ ...v1Course, duration: 'soon' })).toThrow('Bad duration: soon');
    expect(() => courseFromV1({ ...v1Course, duration: '' })).toThrow('Bad duration: ');
    expect(() => courseFromV1({ ...v1Course, difficulty: 7 })).toThrow('Unknown difficulty: 7');
  });

  it('does not change the DTO it was given', () => {
    const dto = structuredClone(v1Course);

    courseFromV1(dto);

    expect(dto).toEqual(v1Course);
  });
});

describe('courseFromV2', () => {
  it('turns the new API course into a CourseCard', () => {
    expect(courseFromV2(v2Course)).toEqual({
      id: 'vue-basics',
      title: 'Vue Basics',
      lessons: 3,
      durationMinutes: 46,
      price: null,
      level: 'beginner',
    });
  });

  it('reads a price given as a string and rejects an unknown level', () => {
    const paid = { ...v2Course, attributes: { ...v2Course.attributes, price: { value: '19.90', currency: 'USD' } } };

    expect(courseFromV2(paid).price).toEqual({ amount: 19.9, currency: 'USD' });
    expect(() => courseFromV2({ ...v2Course, attributes: { ...v2Course.attributes, level: 'EXPERT' } })).toThrow(
      'Unknown level: EXPERT',
    );
  });
});
