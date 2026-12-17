import type { LessonHeader } from './http.js';
import { loadLessonOutline } from './outline.js';

// TODO: the page header must be testable with a fake network too.
export async function openLesson(lessonId: string): Promise<LessonHeader> {
  const outline = await loadLessonOutline(lessonId);
  return {
    title: outline.title,
    summary: `${outline.minutes} min, ${outline.blocks.length} blocks`,
  };
}
