import type { ProgressStorage } from './progress-store.js';

// TODO: the summary only needs to read progress.
export async function progressSummary(storage: ProgressStorage, courseId: string, totalLessons: number): Promise<string> {
  let progress = await storage.load(courseId);
  if (!progress) {
    progress = { courseId, totalLessons, doneLessonIds: [] };
    await storage.save(progress);
  }
  const done = progress.doneLessonIds.length;
  if (done === 0) return 'Not started';
  if (done >= progress.totalLessons) return 'Course completed';
  return `${done} of ${progress.totalLessons} lessons done`;
}
