import type { QuizTelemetry } from './quiz-types';
import type { AnalyticsClient, AnalyticsProps, ErrorTracker } from './vendors';

export interface TelemetryVendors {
  analytics: AnalyticsClient;
  errors: ErrorTracker;
}

function quietly(call: () => void): void {
  try {
    call();
  } catch {
    // monitoring must never break the quiz
  }
}

export function createQuizTelemetry({ analytics, errors }: TelemetryVendors): QuizTelemetry {
  const track = (name: string, props: AnalyticsProps) =>
    quietly(() => analytics.track(name, { ...props, platform: 'web' }));
  const breadcrumb = (message: string) => quietly(() => errors.addBreadcrumb(message, 'quiz'));

  return {
    quizStarted(quizId) {
      track('quiz_started', { quiz_id: quizId });
      breadcrumb(`Quiz ${quizId} started`);
    },
    quizSubmitted(quizId, result) {
      track('quiz_submitted', { quiz_id: quizId, score: result.score, passed: result.passed });
      breadcrumb(`Quiz ${quizId} submitted`);
    },
    quizFailed(quizId, error) {
      quietly(() => errors.captureException(error, { level: 'error', tags: { feature: 'quiz', quiz_id: quizId } }));
      track('quiz_failed', { quiz_id: quizId });
    },
  };
}
