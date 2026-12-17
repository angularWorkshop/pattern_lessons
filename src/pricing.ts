import type { Cart, OrderTotals } from './types.js';

// TODO: the price calculation from checkout(), moved here unchanged.
export function priceCart(cart: Cart): OrderTotals {
  throw new Error('Not implemented: priceCart');
}
