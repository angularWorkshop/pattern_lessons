import type { ScoringStrategies } from './exam';
import { exact } from './strategies/exact';
import { partial } from './strategies/partial';
import { penalty } from './strategies/penalty';

export const scoringStrategies: ScoringStrategies = { exact, partial, penalty };
