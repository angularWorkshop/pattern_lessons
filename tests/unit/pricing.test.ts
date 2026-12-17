import { basicPrice } from '../../src/plans/basic.js';
import { proPrice } from '../../src/plans/pro.js';
import { teamPrice } from '../../src/plans/team.js';
import { createPricing, defaultPlans, quote } from '../../src/pricing.js';
import type { PricingPlan } from '../../src/types.js';

describe('old plans keep their prices', () => {
  it('quote prices basic and pro exactly as before', () => {
    expect(quote({ planId: 'basic', seats: 1, months: 1 })).toBe(1500);
    expect(quote({ planId: 'basic', seats: 1, months: 12 })).toBe(15000);
    expect(quote({ planId: 'pro', seats: 4, months: 1 })).toBe(10000);
    expect(quote({ planId: 'pro', seats: 4, months: 12 })).toBe(100000);
    expect(() => quote({ planId: 'basic', seats: 2, months: 1 })).toThrow('Basic plan is for one seat');
  });

  it('quote rejects an unknown plan', () => {
    expect(() => quote({ planId: 'gold', seats: 1, months: 1 })).toThrow('Unknown plan: gold');
  });
});

describe('the extension point', () => {
  it('defaultPlans lists basic, pro and team, reusing the old price functions as they are', () => {
    expect(defaultPlans.map((plan) => plan.id)).toEqual(['basic', 'pro', 'team']);
    expect(defaultPlans[0]!.price).toBe(basicPrice);
    expect(defaultPlans[1]!.price).toBe(proPrice);
    expect(defaultPlans[2]!.price).toBe(teamPrice);
  });

  it('createPricing quotes through the plan with the order planId', () => {
    const price = vi.fn(() => 777);
    const pricing = createPricing([{ id: 'campus', price }]);
    const order = { planId: 'campus', seats: 50, months: 12 } as const;

    expect(pricing.quote(order)).toBe(777);
    expect(price).toHaveBeenCalledTimes(1);
    expect(price).toHaveBeenCalledWith(order);
  });

  it('a new plan is one more entry, without changing createPricing', () => {
    const campus: PricingPlan = { id: 'campus', price: (order) => order.seats * 100 };
    const pricing = createPricing([...defaultPlans, campus]);

    expect(pricing.quote({ planId: 'campus', seats: 50, months: 1 })).toBe(5000);
    expect(pricing.quote({ planId: 'pro', seats: 2, months: 1 })).toBe(5000);
    expect(pricing.planIds()).toEqual(['basic', 'pro', 'team', 'campus']);
  });

  it('rejects an unknown plan and a duplicate id', () => {
    expect(() => createPricing(defaultPlans).quote({ planId: 'gold', seats: 1, months: 1 })).toThrow('Unknown plan: gold');
    expect(() => createPricing([...defaultPlans, { id: 'pro', price: () => 0 }])).toThrow('Duplicate plan: pro');
  });

  it('two pricings do not share plans and the given list is not changed', () => {
    const plans: PricingPlan[] = [{ id: 'basic', price: basicPrice }];
    const small = createPricing(plans);
    const full = createPricing(defaultPlans);

    expect(() => small.quote({ planId: 'pro', seats: 1, months: 1 })).toThrow('Unknown plan: pro');
    expect(full.quote({ planId: 'pro', seats: 1, months: 1 })).toBe(2500);
    expect(plans).toHaveLength(1);
    expect(defaultPlans).toHaveLength(3);
  });
});

describe('the Team plan', () => {
  it('costs 1800 per seat a month', () => {
    expect(teamPrice({ planId: 'team', seats: 3, months: 1 })).toBe(5400);
    expect(teamPrice({ planId: 'team', seats: 10, months: 1 })).toBe(18000);
  });

  it('a year costs ten months', () => {
    expect(teamPrice({ planId: 'team', seats: 5, months: 12 })).toBe(90000);
  });

  it('needs at least 3 seats', () => {
    expect(() => teamPrice({ planId: 'team', seats: 2, months: 1 })).toThrow('Team plan needs at least 3 seats');
  });

  it('quote knows the Team plan', () => {
    expect(quote({ planId: 'team', seats: 4, months: 12 })).toBe(72000);
  });
});
