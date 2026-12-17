import { discountRules, renewalPrice, type DiscountRules } from '../../src/discounts';

describe('discountRules and renewalPrice', () => {
  it('keeps one rule per plan: monthly, yearly and student', () => {
    expect(Object.keys(discountRules).sort()).toEqual(['monthly', 'student', 'yearly']);
    expect(discountRules.student?.(990)).toBe(495);
  });

  it('prices every plan by its rule', () => {
    expect(renewalPrice({ plan: 'monthly', basePrice: 990 })).toBe(990);
    expect(renewalPrice({ plan: 'yearly', basePrice: 990 })).toBe(792);
    expect(renewalPrice({ plan: 'student', basePrice: 990 })).toBe(495);
    expect(renewalPrice({ plan: 'student', basePrice: 999 })).toBe(500);
  });

  it('picks up a new plan added as one more rule', () => {
    const rules: DiscountRules = { ...discountRules, team: (basePrice) => basePrice - 100 };
    expect(renewalPrice({ plan: 'team', basePrice: 990 }, rules)).toBe(890);
    expect(renewalPrice({ plan: 'yearly', basePrice: 990 }, rules)).toBe(792);
    expect('team' in discountRules).toBe(false);
  });

  it('uses only the rules it was given and throws for a plan without a rule', () => {
    const rules: DiscountRules = { yearly: () => 1 };
    expect(renewalPrice({ plan: 'yearly', basePrice: 990 }, rules)).toBe(1);
    expect(() => renewalPrice({ plan: 'monthly', basePrice: 990 }, rules)).toThrow(
      'No discount rule for plan: monthly',
    );
    expect(() => renewalPrice({ plan: 'corporate', basePrice: 990 })).toThrow(
      'No discount rule for plan: corporate',
    );
  });
});
