import { readFileSync } from 'node:fs';
import type { CourseLine, DigestInput } from '../../src/digest';
import { formatEnglishDigest } from '../../src/digest/en-digest';
import { formatDigest as legacy } from '../../src/legacy-digest';

const base: DigestInput = { learnerName: 'Sam', locale: 'en', plan: 'pro', streakDays: 0, courses: [] };
const course = (fields: Partial<CourseLine>): CourseLine => ({
  title: 'Patterns',
  done: 1,
  total: 2,
  lastActivity: '2026-12-15T18:30:00.000Z',
  ...fields,
});

describe('the new English formatter', () => {
  it('matches legacy on every streak from 0 to 30 days, on both plans', () => {
    for (let days = 0; days <= 30; days++) {
      for (const plan of ['free', 'pro'] as const) {
        const input = { ...base, plan, streakDays: days };
        expect(formatEnglishDigest(input), `${plan}, ${days} days`).toBe(legacy(input));
      }
    }
  });

  it('matches legacy on every progress of courses with up to 7 exercises', () => {
    for (let total = 0; total <= 7; total++) {
      for (let done = 0; done <= total; done++) {
        const input = { ...base, courses: [course({ done, total })] };
        expect(formatEnglishDigest(input), `${done} of ${total}`).toBe(legacy(input));
      }
    }
    const thirds = { ...base, courses: [course({ done: 1, total: 3 }), course({ done: 2, total: 3 }), course({ done: 199, total: 200 })] };
    expect(formatEnglishDigest(thirds)).toBe(legacy(thirds));
  });

  it('matches legacy on titles around the 30 character limit and on dates', () => {
    for (let length = 25; length <= 35; length++) {
      const input = { ...base, courses: [course({ title: 'x'.repeat(length) })] };
      expect(formatEnglishDigest(input), `${length} characters`).toBe(legacy(input));
    }
    const dates = { ...base, courses: [course({ lastActivity: null }), course({ lastActivity: '2027-01-02T00:00:00.000Z', done: 0, total: 0 })] };
    expect(formatEnglishDigest(dates)).toBe(legacy(dates));
  });

  it('is written from scratch and does not call the legacy formatter', () => {
    const source = readFileSync(new URL('../../src/digest/en-digest.ts', import.meta.url), 'utf8');
    expect(source).not.toMatch(/legacy-digest/);
  });
});
