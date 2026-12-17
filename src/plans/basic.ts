import type { SubscriptionOrder } from '../types.js';

// Existing plan. It is in production and covered by its own tests: do not change it.
export function basicPrice(order: SubscriptionOrder): number {
  if (order.seats !== 1) throw new Error('Basic plan is for one seat');
  return order.months === 12 ? 15000 : 1500;
}
