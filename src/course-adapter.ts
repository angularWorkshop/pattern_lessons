import { DEFAULT_COVER, type CourseCardModel, type CourseLevel } from './course-card';
import type { ApiCourseDto } from './courses-api';

const levels: Record<ApiCourseDto['difficulty'], CourseLevel> = {
  1: 'beginner',
  2: 'intermediate',
  3: 'advanced',
};

function toStartDate(value: string | undefined): Date | null {
  if (!value) return null;
  return new Date(`${value}T00:00:00Z`);
}

export function toCourseCardModel(dto: ApiCourseDto): CourseCardModel {
  const priceRub = (dto.price_kopecks ?? 0) / 100;
  return {
    id: dto.uuid,
    title: dto.name.trim(),
    priceRub,
    isFree: priceRub === 0,
    lessonsCount: dto.lessons?.length ?? 0,
    startsAt: toStartDate(dto.start_date),
    level: levels[dto.difficulty],
    coverUrl: dto.media?.cover ?? DEFAULT_COVER,
  };
}
