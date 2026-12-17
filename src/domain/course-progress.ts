export interface CourseProgress {
  studentId: string;
  courseId: string;
  exerciseIds: string[];
  completed: string[];
  passingScore: number;
}

// TODO: the completion rules of a course, as pure functions over CourseProgress.

export function isPassed(progress: CourseProgress, score: number): boolean {
  throw new Error(`Not implemented: isPassed (${progress.courseId}, ${score})`);
}

export function recordCompletion(progress: CourseProgress, exerciseId: string): CourseProgress {
  throw new Error(`Not implemented: recordCompletion (${progress.courseId}, ${exerciseId})`);
}

export function isCourseComplete(progress: CourseProgress): boolean {
  throw new Error(`Not implemented: isCourseComplete (${progress.courseId})`);
}
