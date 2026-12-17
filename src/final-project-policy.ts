import type { Candidate } from './candidate';
import { and, decide, not, or, spec, type Decision } from './specification';

export const PASSING_QUIZ_SCORE = 70;

export const allExercisesDone = spec<Candidate>(
  (c) => c.totalExercises > 0 && c.completedExercises >= c.totalExercises,
  (c) => `Complete all exercises: ${c.completedExercises} of ${c.totalExercises} done`,
);

export const quizPassed = spec<Candidate>(
  (c) => c.quizScore !== null && c.quizScore >= PASSING_QUIZ_SCORE,
  `Pass the final quiz with at least ${PASSING_QUIZ_SCORE} points`,
);

export const activeSubscription = spec<Candidate>(
  (c) => c.subscriptionEndsAt !== null && c.subscriptionEndsAt > c.now.toISOString(),
  'No active subscription',
);

export const coursePurchased = spec<Candidate>((c) => c.purchased, 'Course is not purchased');

export const blocked = spec<Candidate>((c) => c.blocked, 'Account is not blocked');

export const finalProjectPolicy = and(
  allExercisesDone,
  quizPassed,
  or(activeSubscription, coursePurchased),
  not(blocked, 'Account is blocked'),
);

export function canOpenFinalProject(candidate: Candidate): Decision {
  return decide(finalProjectPolicy, candidate);
}
