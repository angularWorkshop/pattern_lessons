export interface CourseProgress {
  studentId: string;
  courseId: string;
  exerciseIds: string[];
  completed: string[];
  passingScore: number;
}

export function isPassed(progress: CourseProgress, score: number): boolean {
  return score >= progress.passingScore;
}

export function recordCompletion(progress: CourseProgress, exerciseId: string): CourseProgress {
  if (!progress.exerciseIds.includes(exerciseId)) throw new Error(`Unknown exercise: ${exerciseId}`);
  if (progress.completed.includes(exerciseId)) return progress;
  return { ...progress, completed: [...progress.completed, exerciseId] };
}

export function isCourseComplete(progress: CourseProgress): boolean {
  return progress.exerciseIds.length > 0 && progress.exerciseIds.every((id) => progress.completed.includes(id));
}
