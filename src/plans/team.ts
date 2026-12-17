import type { SubscriptionOrder } from '../types.js';

export function teamPrice(order: SubscriptionOrder): number {
  if (order.seats < 3) throw new Error('Team plan needs at least 3 seats');
  const monthly = order.seats * 1800;
  return order.months === 12 ? monthly * 10 : monthly;
}
