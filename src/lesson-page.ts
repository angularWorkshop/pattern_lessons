import { browserFetcher, type Fetcher, type LessonHeader } from './http.js';
import { loadLessonOutline } from './outline.js';

export async function openLesson(lessonId: string, fetcher: Fetcher = browserFetcher): Promise<LessonHeader> {
  const outline = await loadLessonOutline(lessonId, fetcher);
  return {
    title: outline.title,
    summary: `${outline.minutes} min, ${outline.blocks.length} blocks`,
  };
}
