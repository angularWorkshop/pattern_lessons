import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Question } from '../../src/exam';
import { gradeExam } from '../../src/grader';
import { scoringStrategies } from '../../src/scoring';
import { exact } from '../../src/strategies/exact';
import { partial } from '../../src/strategies/partial';
import { penalty } from '../../src/strategies/penalty';

const exam: Question[] = [
  { id: 'q1', options: ['a', 'b', 'c'], correct: ['a'], points: 2, scoring: 'exact' },
  { id: 'q2', options: ['a', 'b', 'c', 'd'], correct: ['a', 'b'], points: 4, scoring: 'partial' },
  { id: 'q3', options: ['a', 'b', 'c', 'd'], correct: ['a', 'b'], points: 4, scoring: 'penalty' },
];

describe('scoring strategies of the course check', () => {
  it('the registry has the old strategies as they are and the new one', () => {
    expect(Object.keys(scoringStrategies).sort()).toEqual(['exact', 'partial', 'penalty']);
    expect(scoringStrategies.exact).toBe(exact);
    expect(scoringStrategies.partial).toBe(partial);
    expect(scoringStrategies.penalty).toBe(penalty);
  });

  it('the old strategies still score as before', () => {
    expect(exact(exam[0]!, ['a'])).toBe(2);
    expect(exact(exam[0]!, ['a', 'b'])).toBe(0);
    expect(partial(exam[1]!, ['a'])).toBe(2);
    expect(partial(exam[1]!, ['a', 'c'])).toBe(0);
  });

  it('the old strategies and the grader are not edited', () => {
    const hash = (path: string) =>
      createHash('sha256')
        .update(readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r\n/g, '\n'))
        .digest('hex')
        .slice(0, 16);

    expect([
      hash('../../src/strategies/exact.ts'),
      hash('../../src/strategies/partial.ts'),
      hash('../../src/grader.ts'),
    ]).toEqual(['d28b0c5d7d2efac3', 'dd12fc0096a67ef4', 'cba1ebd615291c35']);
  });

  it('the grader picks the new strategy from the registry by name', () => {
    const result = gradeExam(exam, { q1: ['a'], q2: ['a'], q3: ['a', 'c'] }, scoringStrategies);

    expect(result).toEqual({ score: 4, max: 10, perQuestion: { q1: 2, q2: 2, q3: 0 } });
  });

  it.each(['exact', 'partial', 'penalty'])('%s stays between zero and the question points', (name) => {
    const strategy = scoringStrategies[name]!;
    const question: Question = { id: 'q', options: ['a', 'b', 'c', 'd'], correct: ['a', 'b'], points: 4, scoring: name };
    const answers = [[], ['a'], ['a', 'b'], ['c'], ['a', 'b', 'c', 'd'], ['d', 'd', 'd'], ['x']];

    for (const answer of answers) {
      const earned = strategy(question, answer);
      expect(earned).toBeGreaterThanOrEqual(0);
      expect(earned).toBeLessThanOrEqual(question.points);
    }
  });
});
