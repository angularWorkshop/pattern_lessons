import type { ProgressReader } from './progress-store.js';

export async function progressSummary(reader: ProgressReader, courseId: string, totalLessons: number): Promise<string> {
  const progress = (await reader.load(courseId)) ?? { courseId, totalLessons, doneLessonIds: [] };
  const done = progress.doneLessonIds.length;
  if (done === 0) return 'Not started';
  if (done >= progress.totalLessons) return 'Course completed';
  return `${done} of ${progress.totalLessons} lessons done`;
}
