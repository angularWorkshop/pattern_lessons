import type { SubscriptionOrder } from '../types.js';

// TODO: the new Team plan, priced by the rules in the task.
export function teamPrice(order: SubscriptionOrder): number {
  throw new Error('Not implemented: teamPrice');
}
