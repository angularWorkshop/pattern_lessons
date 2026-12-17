import type { CourseCard } from './course-card.js';

// The catalog page knows only the card model, never the backend DTO.
export function cardLine(card: CourseCard): string {
  switch (card.kind) {
    case 'free':
      return `${card.title} · free · ${card.lessonCount} lessons`;
    case 'paid':
      return `${card.title} · ${card.priceLabel} · ${card.lessonCount} lessons`;
    case 'soon':
      return `${card.title} · soon${card.startsAt ? ` · ${card.startsAt.toISOString().slice(0, 10)}` : ''}`;
  }
}
