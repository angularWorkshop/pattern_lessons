export interface QuizResult {
  score: number;
  passed: boolean;
}

export interface QuizApi {
  submit(quizId: string, answers: string[]): Promise<QuizResult>;
}

// Everything the quiz needs to report. It knows nothing about the vendors.
export interface QuizTelemetry {
  quizStarted(quizId: string): void;
  quizSubmitted(quizId: string, result: QuizResult): void;
  quizFailed(quizId: string, error: unknown): void;
}

export interface QuizFlow {
  start(quizId: string): void;
  submit(quizId: string, answers: string[]): Promise<QuizResult>;
}
