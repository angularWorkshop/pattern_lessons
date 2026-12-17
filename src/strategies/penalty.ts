import type { ScoringStrategy } from '../exam';

export const penalty: ScoringStrategy = (question, answer) => {
  const share = question.points / question.correct.length;
  let earned = 0;
  for (const option of new Set(answer)) {
    earned += question.correct.includes(option) ? share : -share;
  }
  return Math.max(0, Math.round(earned * 100) / 100);
};
