import { basicPrice } from './plans/basic.js';
import { proPrice } from './plans/pro.js';
import type { Pricing, PricingPlan, SubscriptionOrder } from './types.js';

// TODO: today every new plan means one more branch in quote().
// Make a place where plans are listed, so that a new plan is one more entry and the old ones stay untouched.
export const defaultPlans: PricingPlan[] = [];

export function createPricing(plans: PricingPlan[]): Pricing {
  throw new Error('Not implemented: createPricing');
}

export function quote(order: SubscriptionOrder): number {
  if (order.planId === 'basic') return basicPrice(order);
  if (order.planId === 'pro') return proPrice(order);
  throw new Error(`Unknown plan: ${order.planId}`);
}
