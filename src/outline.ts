import type { LessonOutline, OutlineDto } from './http.js';

// TODO: the function calls the global fetch itself, so a test cannot run it without the network.
// Let the caller pass the way to request a URL; calls without it must keep working as before.
export async function loadLessonOutline(lessonId: string): Promise<LessonOutline> {
  const response = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/outline`);
  if (!response.ok) throw new Error(`Outline request failed: ${response.status}`);
  const dto = (await response.json()) as OutlineDto;
  return {
    title: dto.title.trim(),
    blocks: dto.blocks ?? [],
    minutes: Math.ceil((dto.duration_sec ?? 0) / 60),
  };
}
