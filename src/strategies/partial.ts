import type { ScoringStrategy } from '../exam';

export const partial: ScoringStrategy = (question, answer) => {
  const chosen = new Set(answer);
  if ([...chosen].some((option) => !question.correct.includes(option))) return 0;
  const right = question.correct.filter((option) => chosen.has(option)).length;
  return Math.round((question.points * right * 100) / question.correct.length) / 100;
};
