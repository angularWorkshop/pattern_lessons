import type { SubscriptionOrder } from '../types.js';

// Existing plan. It is in production and covered by its own tests: do not change it.
export function proPrice(order: SubscriptionOrder): number {
  if (order.seats < 1) throw new Error('Pro plan needs at least one seat');
  const monthly = order.seats * 2500;
  return order.months === 12 ? monthly * 10 : monthly;
}
