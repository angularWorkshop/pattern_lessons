import type { Progress } from './progress.js';
import type { ProgressStorage } from './progress-store.js';

// Marks a lesson as done. It reads and writes, so it needs a full storage.
export async function completeLesson(
  storage: ProgressStorage,
  courseId: string,
  lessonId: string,
  totalLessons: number,
): Promise<Progress> {
  const progress = (await storage.load(courseId)) ?? { courseId, totalLessons, doneLessonIds: [] };
  if (!progress.doneLessonIds.includes(lessonId)) progress.doneLessonIds.push(lessonId);
  await storage.save(progress);
  return progress;
}
