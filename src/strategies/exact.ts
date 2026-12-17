import type { ScoringStrategy } from '../exam';

export const exact: ScoringStrategy = (question, answer) => {
  const chosen = new Set(answer);
  const same = chosen.size === question.correct.length && question.correct.every((option) => chosen.has(option));
  return same ? question.points : 0;
};
