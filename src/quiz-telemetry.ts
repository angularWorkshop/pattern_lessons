import type { QuizTelemetry } from './quiz-types';
import type { AnalyticsClient, ErrorTracker } from './vendors';

export interface TelemetryVendors {
  analytics: AnalyticsClient;
  errors: ErrorTracker;
}

// TODO: hide both vendors behind the three QuizTelemetry methods.
// A broken analytics or error tracking service must never break the quiz.
export function createQuizTelemetry({ analytics, errors }: TelemetryVendors): QuizTelemetry {
  throw new Error('Not implemented: createQuizTelemetry');
}
