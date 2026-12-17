import { cardLine } from '../../src/catalog.js';
import { createCourseCard, createCourseCards } from '../../src/course-card-factory.js';
import type { CourseDto } from '../../src/course-dto.js';

const dto = (overrides: Partial<CourseDto> = {}): CourseDto => ({
  course_id: 'ts-basics',
  title: 'TypeScript basics',
  status: 'published',
  is_free: false,
  price_rub: 1990,
  lessons_count: 24,
  tags: 'typescript',
  starts_at: null,
  ...overrides,
});

describe('createCourseCard: kind of card', () => {
  it('a published course with a price becomes a paid card', () => {
    expect(createCourseCard(dto())).toEqual({
      kind: 'paid',
      id: 'ts-basics',
      title: 'TypeScript basics',
      tags: ['typescript'],
      lessonCount: 24,
      price: 1990,
      priceLabel: '1990 ₽',
    });
  });

  it('is_free gives a free card without price fields', () => {
    expect(createCourseCard(dto({ is_free: true, price_rub: 1990 }))).toEqual({
      kind: 'free',
      id: 'ts-basics',
      title: 'TypeScript basics',
      tags: ['typescript'],
      lessonCount: 24,
    });
  });

  it('a price of zero also means free, as a number or a string', () => {
    expect(createCourseCard(dto({ price_rub: 0 })).kind).toBe('free');
    expect(createCourseCard(dto({ price_rub: '0', is_free: null })).kind).toBe('free');
  });

  it('coming_soon gives a soon card with the start date and no lessons or price', () => {
    expect(createCourseCard(dto({ status: 'coming_soon', starts_at: '2027-02-01T00:00:00Z' }))).toEqual({
      kind: 'soon',
      id: 'ts-basics',
      title: 'TypeScript basics',
      tags: ['typescript'],
      startsAt: new Date('2027-02-01T00:00:00Z'),
    });
  });
});

describe('createCourseCard: normalization', () => {
  it('numbers can come as strings, with spaces in the price', () => {
    const card = createCourseCard(dto({ course_id: 42, price_rub: '12 990', lessons_count: '18' }));

    expect(card).toMatchObject({ kind: 'paid', id: '42', price: 12990, priceLabel: '12990 ₽', lessonCount: 18 });
  });

  it('a missing or broken lesson count becomes 0', () => {
    for (const lessons_count of [null, 'many', -3, 2.5]) {
      expect(createCourseCard(dto({ lessons_count }))).toMatchObject({ lessonCount: 0 });
    }
  });

  it('the title is trimmed, an empty one becomes Untitled course', () => {
    expect(createCourseCard(dto({ title: '  Vue  ' })).title).toBe('Vue');
    expect(createCourseCard(dto({ title: null })).title).toBe('Untitled course');
    expect(createCourseCard(dto({ title: '   ' })).title).toBe('Untitled course');
  });

  it('tags: split by comma, trimmed, lower case, without empty ones and repeats', () => {
    expect(createCourseCard(dto({ tags: ' TypeScript, vue,,typescript , Vue ' })).tags).toEqual(['typescript', 'vue']);
    expect(createCourseCard(dto({ tags: null })).tags).toEqual([]);
  });

  it('a soon card without a date or with a broken one has startsAt null', () => {
    expect(createCourseCard(dto({ status: 'coming_soon', starts_at: null }))).toMatchObject({ startsAt: null });
    expect(createCourseCard(dto({ status: 'coming_soon', starts_at: 'next spring' }))).toMatchObject({ startsAt: null });
  });
});

describe('createCourseCard: errors', () => {
  it('a DTO without id is an error', () => {
    expect(() => createCourseCard(dto({ course_id: null }))).toThrow('Course DTO without id');
    expect(() => createCourseCard(dto({ course_id: '  ' }))).toThrow('Course DTO without id');
  });

  it('a draft is not shown', () => {
    expect(() => createCourseCard(dto({ status: 'draft' }))).toThrow('Course ts-basics is a draft');
  });

  it('a paid course without a usable price is an error', () => {
    for (const price_rub of [null, 'soon', -100]) {
      expect(() => createCourseCard(dto({ price_rub }))).toThrow('Course ts-basics has no price');
    }
  });
});

describe('createCourseCards', () => {
  it('builds cards in order and counts the DTOs it skipped', () => {
    const { cards, skipped } = createCourseCards([
      dto({ course_id: 'a' }),
      dto({ course_id: null }),
      dto({ course_id: 'b', status: 'draft' }),
      dto({ course_id: 'c', is_free: true }),
      dto({ course_id: 'd', price_rub: null }),
    ]);

    expect(cards.map((card) => `${card.id}:${card.kind}`)).toEqual(['a:paid', 'c:free']);
    expect(skipped).toBe(3);
  });

  it('the catalog page shows the cards it gets from the factory', () => {
    const { cards } = createCourseCards([
      dto({ title: 'Vue', is_free: true, lessons_count: '12' }),
      dto({ title: 'Patterns', price_rub: '2 490' }),
      dto({ title: 'Nuxt', status: 'coming_soon', starts_at: '2027-03-01' }),
    ]);

    expect(cards.map(cardLine)).toEqual([
      'Vue · free · 12 lessons',
      'Patterns · 2490 ₽ · 24 lessons',
      'Nuxt · soon · 2027-03-01',
    ]);
  });
});
