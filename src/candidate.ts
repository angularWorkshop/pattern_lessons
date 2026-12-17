export interface Candidate {
  completedExercises: number;
  totalExercises: number;
  quizScore: number | null;
  subscriptionEndsAt: string | null;
  purchased: boolean;
  blocked: boolean;
  now: Date;
}
