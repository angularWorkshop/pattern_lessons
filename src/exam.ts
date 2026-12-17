export interface Question {
  id: string;
  options: string[];
  correct: string[];
  points: number;
  scoring: string;
}

export type Answers = Record<string, string[]>;

export type ScoringStrategy = (question: Question, answer: string[]) => number;

export type ScoringStrategies = Record<string, ScoringStrategy>;

export interface ExamResult {
  score: number;
  max: number;
  perQuestion: Record<string, number>;
}
