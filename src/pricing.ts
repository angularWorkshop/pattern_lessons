import type { Cart, Country, OrderTotals } from './types.js';

const TAX_RATES: Record<Country, number> = { US: 0, DE: 0.19, UK: 0.2 };

function promoDiscount(promoCode: string | undefined, subtotal: number): number {
  if (promoCode === undefined) return 0;
  if (promoCode === 'STUDENT10') return Math.round(subtotal * 0.1);
  if (promoCode === 'WELCOME500') return Math.min(500, subtotal);
  throw new Error(`Unknown promo code: ${promoCode}`);
}

export function priceCart(cart: Cart): OrderTotals {
  const subtotal = cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const discount = promoDiscount(cart.promoCode, subtotal);
  const tax = Math.round((subtotal - discount) * TAX_RATES[cart.country]);
  return { subtotal, discount, tax, total: subtotal - discount + tax };
}
