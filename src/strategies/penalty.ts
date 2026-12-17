import type { ScoringStrategy } from '../exam';

// TODO: a new scoring rule: correct options add points, wrong options take them away.
export const penalty: ScoringStrategy = (question, answer) => {
  throw new Error('Not implemented: penalty');
};
