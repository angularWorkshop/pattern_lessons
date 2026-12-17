import { describe, expect, it } from 'vitest';
import { toCourseCardModel } from '../../src/course-adapter';
import { DEFAULT_COVER } from '../../src/course-card';
import type { ApiCourseDto } from '../../src/courses-api';

function dto(overrides: Partial<ApiCourseDto> = {}): ApiCourseDto {
  return {
    uuid: 'c-42',
    name: '  Design Patterns  ',
    price_kopecks: 1299000,
    lessons: [{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }],
    start_date: '2027-02-01',
    difficulty: 2,
    media: { cover: '/covers/patterns.png' },
    ...overrides,
  };
}

describe('toCourseCardModel', () => {
  it('turns a paid course from the API into a card model', () => {
    const card = toCourseCardModel(dto());

    expect(card).toEqual({
      id: 'c-42',
      title: 'Design Patterns',
      priceRub: 12990,
      isFree: false,
      lessonsCount: 3,
      startsAt: new Date('2027-02-01T00:00:00Z'),
      level: 'intermediate',
      coverUrl: '/covers/patterns.png',
    });
  });

  it('keeps kopecks as a fraction of a ruble', () => {
    expect(toCourseCardModel(dto({ price_kopecks: 49950 })).priceRub).toBe(499.5);
  });

  it('a course without a price or with a zero price is free', () => {
    for (const price of [null, 0]) {
      const card = toCourseCardModel(dto({ price_kopecks: price }));

      expect(card.priceRub).toBe(0);
      expect(card.isFree).toBe(true);
    }
  });

  it('the start date is midnight UTC of that day', () => {
    const card = toCourseCardModel(dto({ start_date: '2027-03-15' }));

    expect(card.startsAt?.toISOString()).toBe('2027-03-15T00:00:00.000Z');
  });

  it('missing optional fields get safe values', () => {
    const { lessons, start_date, media, ...bare } = dto();

    const card = toCourseCardModel(bare);

    expect(card.lessonsCount).toBe(0);
    expect(card.startsAt).toBeNull();
    expect(card.coverUrl).toBe(DEFAULT_COVER);
    expect(toCourseCardModel(dto({ media: {} })).coverUrl).toBe(DEFAULT_COVER);
  });

  it('difficulty codes become level names', () => {
    expect(toCourseCardModel(dto({ difficulty: 1 })).level).toBe('beginner');
    expect(toCourseCardModel(dto({ difficulty: 2 })).level).toBe('intermediate');
    expect(toCourseCardModel(dto({ difficulty: 3 })).level).toBe('advanced');
  });

  it('does not change the API object', () => {
    const source = dto();
    const copy = structuredClone(source);

    toCourseCardModel(source);

    expect(source).toEqual(copy);
  });
});
