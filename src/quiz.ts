import type { QuizApi, QuizFlow, QuizTelemetry } from './quiz-types';

export function createQuizFlow(api: QuizApi, telemetry: QuizTelemetry): QuizFlow {
  return {
    start(quizId) {
      telemetry.quizStarted(quizId);
    },
    async submit(quizId, answers) {
      if (answers.length === 0) throw new Error('Answer at least one question');
      try {
        const result = await api.submit(quizId, answers);
        telemetry.quizSubmitted(quizId, result);
        return result;
      } catch (error) {
        telemetry.quizFailed(quizId, error);
        throw error;
      }
    },
  };
}
