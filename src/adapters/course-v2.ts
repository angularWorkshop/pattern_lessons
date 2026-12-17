import type { CourseCard, CourseDtoV2, Level } from '../widget-types';

const levels: Record<string, Level> = { BEGINNER: 'beginner', INTERMEDIATE: 'intermediate', ADVANCED: 'advanced' };

export function courseFromV2(dto: CourseDtoV2): CourseCard {
  const { title, lessons, durationSeconds, price, level: levelName } = dto.attributes;
  const level = levels[levelName];
  if (level === undefined) throw new Error(`Unknown level: ${levelName}`);

  return {
    id: dto.id,
    title,
    lessons: lessons.length,
    durationMinutes: Math.ceil(durationSeconds / 60),
    price: price === null ? null : { amount: Number(price.value), currency: price.currency },
    level,
  };
}
