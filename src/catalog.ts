import type { CourseCardModel, CourseSource } from './course-card';

function formatPrice(card: CourseCardModel): string {
  if (card.isFree) return 'Free';
  const rubles = String(card.priceRub).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${rubles} RUB`;
}

function formatStart(card: CourseCardModel): string {
  return card.startsAt ? `starts ${card.startsAt.toISOString().slice(0, 10)}` : 'open now';
}

export function formatCard(card: CourseCardModel): string {
  return [card.title, formatPrice(card), `${card.lessonsCount} lessons`, card.level, formatStart(card)].join(' · ');
}

export async function renderCatalog(source: CourseSource): Promise<string[]> {
  const cards = await source.list();
  return cards.map(formatCard);
}
