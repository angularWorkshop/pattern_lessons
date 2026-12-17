import type { CourseCard, Renderer } from './widget-types';

function formatDuration(minutes: number): string {
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
}

function formatPrice(price: CourseCard['price']): string {
  return price === null ? 'Free' : `${price.amount.toFixed(2)} ${price.currency}`;
}

function compactLines(card: CourseCard): string[] {
  return [card.title, `${card.lessons} lessons, ${formatDuration(card.durationMinutes)}`, formatPrice(card.price)];
}

const levelNames = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;

export function createRenderer(layout: string): Renderer {
  switch (layout) {
    case 'compact':
      return compactLines;
    case 'full':
      return (card) => [...compactLines(card), `Level: ${levelNames[card.level]}`];
    default:
      throw new Error(`Unknown layout: ${layout}`);
  }
}
