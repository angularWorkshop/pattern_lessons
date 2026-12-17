import type { Cart } from './types.js';

export function validateCart(cart: Cart): void {
  if (cart.items.length === 0) throw new Error('Cart is empty');
  for (const item of cart.items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new Error(`Invalid quantity for ${item.courseId}`);
    if (item.priceCents < 0) throw new Error(`Invalid price for ${item.courseId}`);
  }
}
