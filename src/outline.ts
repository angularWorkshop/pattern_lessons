import { browserFetcher, type Fetcher, type LessonOutline, type OutlineDto } from './http.js';

export async function loadLessonOutline(lessonId: string, fetcher: Fetcher = browserFetcher): Promise<LessonOutline> {
  const response = await fetcher(`/api/lessons/${encodeURIComponent(lessonId)}/outline`);
  if (!response.ok) throw new Error(`Outline request failed: ${response.status}`);
  const dto = (await response.json()) as OutlineDto;
  return {
    title: dto.title.trim(),
    blocks: dto.blocks ?? [],
    minutes: Math.ceil((dto.duration_sec ?? 0) / 60),
  };
}
