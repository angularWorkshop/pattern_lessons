import type { CourseCard, CourseDtoV1, Level } from '../widget-types';

const levels: Record<number, Level> = { 1: 'beginner', 2: 'intermediate', 3: 'advanced' };

function parseDuration(text: string): number {
  const match = /^\s*(?:(\d+)h)?\s*(?:(\d+)m)?\s*$/.exec(text);
  if (match === null || (match[1] === undefined && match[2] === undefined)) {
    throw new Error(`Bad duration: ${text}`);
  }
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
}

export function courseFromV1(dto: CourseDtoV1): CourseCard {
  const level = levels[dto.difficulty];
  if (level === undefined) throw new Error(`Unknown difficulty: ${dto.difficulty}`);

  return {
    id: String(dto.course_id),
    title: dto.name.trim(),
    lessons: Number.parseInt(dto.lesson_count, 10),
    durationMinutes: parseDuration(dto.duration),
    price: dto.price_cents === null ? null : { amount: dto.price_cents / 100, currency: dto.currency ?? 'USD' },
    level,
  };
}
