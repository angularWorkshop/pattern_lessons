import type { Answers, ExamResult, Question, ScoringStrategies } from './exam';

export function gradeExam(questions: Question[], answers: Answers, strategies: ScoringStrategies): ExamResult {
  const perQuestion: Record<string, number> = {};
  let score = 0;
  let max = 0;
  for (const question of questions) {
    const strategy = Object.hasOwn(strategies, question.scoring) ? strategies[question.scoring] : undefined;
    if (strategy === undefined) throw new Error(`Unknown scoring: ${question.scoring}`);
    const earned = strategy(question, answers[question.id] ?? []);
    perQuestion[question.id] = earned;
    score += earned;
    max += question.points;
  }
  return { score: Math.round(score * 100) / 100, max, perQuestion };
}
