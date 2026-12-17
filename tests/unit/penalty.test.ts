import { describe, expect, it } from 'vitest';
import type { Question } from '../../src/exam';
import { penalty } from '../../src/strategies/penalty';

const question: Question = {
  id: 'q1',
  options: ['a', 'b', 'c', 'd'],
  correct: ['a', 'b'],
  points: 4,
  scoring: 'penalty',
};

describe('penalty', () => {
  it('gives full points for exactly the correct options', () => {
    expect(penalty(question, ['b', 'a'])).toBe(4);
  });

  it('gives a share of the points for each correct option', () => {
    expect(penalty(question, ['a'])).toBe(2);
  });

  it('takes a share away for each wrong option', () => {
    expect(penalty(question, ['a', 'b', 'c'])).toBe(2);
    expect(penalty(question, ['a', 'c'])).toBe(0);
  });

  it('never goes below zero', () => {
    expect(penalty(question, ['c', 'd'])).toBe(0);
    expect(penalty(question, ['a', 'c', 'd'])).toBe(0);
  });

  it('counts a repeated option once', () => {
    expect(penalty(question, ['a', 'a', 'a'])).toBe(2);
    expect(penalty(question, ['a', 'b', 'c', 'c'])).toBe(2);
  });

  it('gives nothing for an empty answer', () => {
    expect(penalty(question, [])).toBe(0);
  });

  it('rounds to hundredths', () => {
    const third: Question = { ...question, correct: ['a', 'b', 'c'], points: 1 };

    expect(penalty(third, ['a'])).toBe(0.33);
    expect(penalty(third, ['a', 'b'])).toBe(0.67);
  });
});
