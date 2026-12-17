import type { Currency } from './course';

// TODO: turn cents into a price with the currency sign, and minutes into hours and minutes.
export function formatPrice(priceCents: number | null, currency: Currency): string {
  void priceCents;
  void currency;
  throw new Error('Not implemented: formatPrice');
}

export function formatDuration(totalMinutes: number): string {
  void totalMinutes;
  throw new Error('Not implemented: formatDuration');
}
