import type { CourseCard } from './course-card.js';
import type { CourseDto } from './course-dto.js';

const toNumber = (value: string | number | null): number =>
  value === null ? Number.NaN : Number(String(value).replace(/\s/g, '') || Number.NaN);

const toTags = (raw: string | null): string[] => {
  const tags = (raw ?? '').split(',').map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  return [...new Set(tags)];
};

const toLessonCount = (raw: string | number | null): number => {
  const count = toNumber(raw);
  return Number.isInteger(count) && count >= 0 ? count : 0;
};

const toDate = (raw: string | null): Date | null => {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
};

export function createCourseCard(dto: CourseDto): CourseCard {
  const id = dto.course_id === null ? '' : String(dto.course_id).trim();
  if (!id) throw new Error('Course DTO without id');
  if (dto.status === 'draft') throw new Error(`Course ${id} is a draft`);

  const base = { id, title: dto.title?.trim() || 'Untitled course', tags: toTags(dto.tags) };
  if (dto.status === 'coming_soon') return { ...base, kind: 'soon', startsAt: toDate(dto.starts_at) };

  const lessonCount = toLessonCount(dto.lessons_count);
  const price = toNumber(dto.price_rub);
  if (dto.is_free === true || price === 0) return { ...base, kind: 'free', lessonCount };
  if (!Number.isFinite(price) || price < 0) throw new Error(`Course ${id} has no price`);
  return { ...base, kind: 'paid', lessonCount, price, priceLabel: `${price} ₽` };
}

export function createCourseCards(dtos: CourseDto[]): { cards: CourseCard[]; skipped: number } {
  const cards: CourseCard[] = [];
  let skipped = 0;
  for (const dto of dtos) {
    try {
      cards.push(createCourseCard(dto));
    } catch {
      skipped += 1;
    }
  }
  return { cards, skipped };
}
