import { describe, expect, it } from 'vitest';
import type { Candidate } from '../../src/candidate';
import {
  allExercisesDone,
  canOpenFinalProject,
  finalProjectPolicy,
  quizPassed,
} from '../../src/final-project-policy';
import { and, decide, spec } from '../../src/specification';

const NOW = new Date('2026-12-17T12:00:00.000Z');

function candidate(fields: Partial<Candidate> = {}): Candidate {
  return {
    completedExercises: 20,
    totalExercises: 20,
    quizScore: 85,
    subscriptionEndsAt: '2027-01-17T00:00:00.000Z',
    purchased: false,
    blocked: false,
    now: NOW,
    ...fields,
  };
}

describe('final project access policy', () => {
  it('lets a student in when every requirement is met', () => {
    expect(canOpenFinalProject(candidate())).toEqual({ allowed: true });
  });

  it('lists every missing requirement in a fixed order', () => {
    const result = canOpenFinalProject(
      candidate({ completedExercises: 12, quizScore: null, subscriptionEndsAt: null, blocked: true }),
    );
    expect(result).toEqual({
      allowed: false,
      reasons: [
        'Complete all exercises: 12 of 20 done',
        'Pass the final quiz with at least 70 points',
        'No active subscription',
        'Course is not purchased',
        'Account is blocked',
      ],
    });
  });

  it('needs every exercise of a non-empty course', () => {
    expect(allExercisesDone.isSatisfiedBy(candidate({ completedExercises: 19 }))).toBe(false);
    expect(allExercisesDone.whyNot(candidate({ completedExercises: 0, totalExercises: 0 }))).toEqual([
      'Complete all exercises: 0 of 0 done',
    ]);
  });

  it('needs at least 70 points in the final quiz', () => {
    expect(quizPassed.isSatisfiedBy(candidate({ quizScore: 70 }))).toBe(true);
    expect(quizPassed.isSatisfiedBy(candidate({ quizScore: 69 }))).toBe(false);
    expect(quizPassed.isSatisfiedBy(candidate({ quizScore: null }))).toBe(false);
  });

  it('accepts either an active subscription or a purchase', () => {
    expect(canOpenFinalProject(candidate({ subscriptionEndsAt: null, purchased: true }))).toEqual({ allowed: true });
    expect(canOpenFinalProject(candidate({ subscriptionEndsAt: '2026-12-17T12:00:01.000Z' }))).toEqual({ allowed: true });
    expect(canOpenFinalProject(candidate({ subscriptionEndsAt: '2026-12-17T12:00:00.000Z' }))).toEqual({
      allowed: false,
      reasons: ['No active subscription', 'Course is not purchased'],
    });
  });

  it('a blocked account is refused even with everything else done', () => {
    expect(canOpenFinalProject(candidate({ blocked: true, purchased: true }))).toEqual({
      allowed: false,
      reasons: ['Account is blocked'],
    });
  });

  it('the policy is a specification, so a new rule is added without changing it', () => {
    const beforeDeadline = spec<Candidate>((c) => c.now < new Date('2027-01-01T00:00:00.000Z'), 'The final project is closed');
    const winterPolicy = and(finalProjectPolicy, beforeDeadline);
    expect(decide(winterPolicy, candidate())).toEqual({ allowed: true });
    expect(decide(winterPolicy, candidate({ now: new Date('2027-01-02T00:00:00.000Z'), purchased: true }))).toEqual({
      allowed: false,
      reasons: ['The final project is closed'],
    });
    expect(canOpenFinalProject(candidate({ now: new Date('2027-01-02T00:00:00.000Z'), purchased: true }))).toEqual({
      allowed: true,
    });
  });
});
