import type { QuizApi, QuizFlow, QuizResult, QuizTelemetry } from './quiz-types';
import type { AnalyticsClient, ErrorTracker } from './vendors';

// The old code: the quiz talks to both vendors itself.
export function startQuiz(analytics: AnalyticsClient, errors: ErrorTracker, quizId: string): void {
  analytics.track('quiz_started', { quiz_id: quizId, platform: 'web' });
  errors.addBreadcrumb(`Quiz ${quizId} started`, 'quiz');
}

export async function submitQuiz(
  api: QuizApi,
  analytics: AnalyticsClient,
  errors: ErrorTracker,
  quizId: string,
  answers: string[],
): Promise<QuizResult> {
  if (answers.length === 0) throw new Error('Answer at least one question');
  try {
    const result = await api.submit(quizId, answers);
    analytics.track('quiz_submitted', { quiz_id: quizId, score: result.score, passed: result.passed, platform: 'web' });
    errors.addBreadcrumb(`Quiz ${quizId} submitted`, 'quiz');
    return result;
  } catch (error) {
    errors.captureException(error, { level: 'error', tags: { feature: 'quiz', quiz_id: quizId } });
    analytics.track('quiz_failed', { quiz_id: quizId, platform: 'web' });
    throw error;
  }
}

// TODO: the same quiz, but every report goes through QuizTelemetry only.
// When it works, delete startQuiz and submitQuiz.
export function createQuizFlow(api: QuizApi, telemetry: QuizTelemetry): QuizFlow {
  throw new Error('Not implemented: createQuizFlow');
}
