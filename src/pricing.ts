import { basicPrice } from './plans/basic.js';
import { proPrice } from './plans/pro.js';
import { teamPrice } from './plans/team.js';
import type { Pricing, PricingPlan, SubscriptionOrder } from './types.js';

export const defaultPlans: PricingPlan[] = [
  { id: 'basic', price: basicPrice },
  { id: 'pro', price: proPrice },
  { id: 'team', price: teamPrice },
];

export function createPricing(plans: PricingPlan[]): Pricing {
  const byId = new Map<string, PricingPlan>();
  for (const plan of plans) {
    if (byId.has(plan.id)) throw new Error(`Duplicate plan: ${plan.id}`);
    byId.set(plan.id, plan);
  }
  return {
    quote(order) {
      const plan = byId.get(order.planId);
      if (!plan) throw new Error(`Unknown plan: ${order.planId}`);
      return plan.price(order);
    },
    planIds() {
      return [...byId.keys()];
    },
  };
}

const pricing = createPricing(defaultPlans);

export function quote(order: SubscriptionOrder): number {
  return pricing.quote(order);
}
