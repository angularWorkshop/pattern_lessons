import type { Candidate } from './candidate';
import type { Decision, Specification } from './specification';

export const PASSING_QUIZ_SCORE = 70;

function notImplemented(name: string): Specification<Candidate> {
  const fail = (): never => {
    throw new Error(`Not implemented: ${name}`);
  };
  return { isSatisfiedBy: fail, whyNot: fail };
}

// TODO: build each requirement with spec(), and the whole policy from them with and/or/not.
export const allExercisesDone: Specification<Candidate> = notImplemented('allExercisesDone');

export const quizPassed: Specification<Candidate> = notImplemented('quizPassed');

export const finalProjectPolicy: Specification<Candidate> = notImplemented('finalProjectPolicy');

export function canOpenFinalProject(candidate: Candidate): Decision {
  throw new Error(`Not implemented: canOpenFinalProject (${candidate.totalExercises})`);
}
