import type { ScoringStrategies } from './exam';
import { exact } from './strategies/exact';
import { partial } from './strategies/partial';

// TODO: the grader takes its strategies from here; make the new one available.
export const scoringStrategies: ScoringStrategies = { exact, partial };
