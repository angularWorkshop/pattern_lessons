import type { Currency } from './course';

const symbols: Record<Currency, string> = { USD: '$', EUR: '€' };

export function formatPrice(priceCents: number | null, currency: Currency): string {
  if (priceCents === null || priceCents === 0) return 'Free';
  return `${symbols[currency]}${(priceCents / 100).toFixed(2)}`;
}

export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}
