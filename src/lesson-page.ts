import type { CourseProgress } from './subsystems';

export async function openCourse(progress: CourseProgress, courseId: string): Promise<string> {
  const summary = await progress.load(courseId);
  const next = summary.nextExerciseId ? `next: ${summary.nextExerciseId}` : 'all done';
  return `${summary.title}: ${summary.completed}/${summary.total} (${summary.percent}%), ${next}`;
}

export async function onExerciseSolved(progress: CourseProgress, exerciseId: string): Promise<string> {
  const { summary, badges } = await progress.completeExercise(exerciseId);
  const earned = badges.length > 0 ? `, new badges: ${badges.join(', ')}` : '';
  return `${summary.percent}% done${earned}`;
}
