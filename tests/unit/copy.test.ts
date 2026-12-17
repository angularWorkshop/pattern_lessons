import { deepCopy } from '../../src/copy.js';

describe('deepCopy', () => {
  it('copies nested objects and arrays, every level is a new object', () => {
    const source = {
      title: 'Patterns',
      tags: ['ts', 'oop'],
      author: { name: 'Anna', links: { site: 'https://example.test' } },
      lessons: [{ id: 'T01', done: true }],
    };

    const copy = deepCopy(source);

    expect(copy).toEqual(source);
    expect(copy).not.toBe(source);
    expect(copy.tags).not.toBe(source.tags);
    expect(copy.author).not.toBe(source.author);
    expect(copy.author.links).not.toBe(source.author.links);
    expect(copy.lessons[0]).not.toBe(source.lessons[0]);
  });

  it('copies a Date as a new Date with the same time', () => {
    const source = { startsAt: new Date('2026-09-01T09:00:00Z'), dates: [new Date('2026-10-01T09:00:00Z')] };

    const copy = deepCopy(source);
    copy.startsAt.setUTCFullYear(2030);
    copy.dates[0]?.setUTCFullYear(2030);

    expect(copy.startsAt).toBeInstanceOf(Date);
    expect(copy.dates[0]).toBeInstanceOf(Date);
    expect(source.startsAt.toISOString()).toBe('2026-09-01T09:00:00.000Z');
    expect(source.dates[0]?.toISOString()).toBe('2026-10-01T09:00:00.000Z');
  });

  it('keeps null, strings, numbers and booleans as they are', () => {
    expect(deepCopy({ a: null, b: 'x', c: 0, d: false })).toEqual({ a: null, b: 'x', c: 0, d: false });
    expect(deepCopy(null)).toBeNull();
    expect(deepCopy(42)).toBe(42);
    expect(deepCopy([[1, 2], [3]])).toEqual([[1, 2], [3]]);
  });
});
