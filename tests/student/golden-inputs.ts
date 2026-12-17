import type { DigestInput } from '../../src/digest';
import type { GoldenInput } from '../../src/testing/golden-master';

const learner = (fields: Partial<DigestInput>): DigestInput => ({
  learnerName: 'Anna',
  locale: 'en',
  plan: 'pro',
  streakDays: 0,
  courses: [],
  ...fields,
});

const course = (title: string, done: number, total: number, lastActivity: string | null = '2026-12-15T18:30:00.000Z') => ({
  title,
  done,
  total,
  lastActivity,
});

export const goldenInputs: GoldenInput<DigestInput>[] = [
  { name: 'en, no courses, free plan', input: learner({ plan: 'free' }) },
  { name: 'ru, no courses', input: learner({ locale: 'ru', learnerName: 'Олег' }) },
  {
    name: 'en, rounding and a finished course',
    input: learner({ courses: [course('Patterns', 2, 3), course('TypeScript', 10, 10), course('Vue', 1, 6)] }),
  },
  {
    name: 'ru, course without exercises and not started',
    input: learner({ locale: 'ru', courses: [course('Алгоритмы', 0, 0), course('Паттерны', 0, 12, null)] }),
  },
  {
    name: 'en, not started',
    input: learner({ courses: [course('Angular', 0, 8, null)] }),
  },
  {
    name: 'titles of 30 and 31 characters',
    input: learner({
      courses: [course('A'.repeat(30), 1, 2), course('Design Patterns in TypeScript 5', 1, 2)],
    }),
  },
  { name: 'en, one day streak', input: learner({ streakDays: 1 }) },
  { name: 'en, many days streak', input: learner({ streakDays: 12, plan: 'free' }) },
  { name: 'ru, 21 days', input: learner({ locale: 'ru', streakDays: 21 }) },
  { name: 'ru, 11 days', input: learner({ locale: 'ru', streakDays: 11 }) },
  { name: 'ru, 3 days', input: learner({ locale: 'ru', streakDays: 3 }) },
  { name: 'ru, 13 days, free', input: learner({ locale: 'ru', streakDays: 13, plan: 'free' }) },
  { name: 'ru, 5 days', input: learner({ locale: 'ru', streakDays: 5 }) },
];
