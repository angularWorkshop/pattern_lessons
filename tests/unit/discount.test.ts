import { describe, expect, it, vi } from 'vitest';
import type { DiscountStrategies } from '../../src/checkout';
import { checkoutSummary } from '../../src/checkout-summary';
import { createDiscountCalculator } from '../../src/discount';
import { discountStrategies } from '../../src/discount-strategies';

const cart = { subtotal: 3999, items: 2 };

describe('createDiscountCalculator', () => {
  it('applies the strategy of the promo kind and returns the discount and the total', () => {
    const calculate = createDiscountCalculator(discountStrategies);

    expect(calculate(cart, { kind: 'percent', value: 15 })).toEqual({ discount: 600, total: 3399 });
    expect(calculate(cart, { kind: 'fixed', value: 500 })).toEqual({ discount: 500, total: 3499 });
  });

  it('calls only the chosen strategy, once, with the cart and the promo value', () => {
    const strategies = { percent: vi.fn(() => 100), fixed: vi.fn(() => 200) };

    createDiscountCalculator(strategies)(cart, { kind: 'fixed', value: 7 });

    expect(strategies.fixed).toHaveBeenCalledTimes(1);
    expect(strategies.fixed).toHaveBeenCalledWith(cart, 7);
    expect(strategies.percent).not.toHaveBeenCalled();
  });

  it('never gives more than the subtotal and never less than zero', () => {
    const calculate = createDiscountCalculator({ ...discountStrategies, broken: () => -150 });

    expect(calculate(cart, { kind: 'fixed', value: 5000 })).toEqual({ discount: 3999, total: 0 });
    expect(calculate(cart, { kind: 'broken', value: 0 })).toEqual({ discount: 0, total: 3999 });
  });

  it('without a promo there is no discount and no strategy call', () => {
    const percent = vi.fn(() => 100);

    expect(createDiscountCalculator({ percent })(cart, null)).toEqual({ discount: 0, total: 3999 });
    expect(percent).not.toHaveBeenCalled();
  });

  it('rejects an unknown promo kind, including names that every object has', () => {
    const calculate = createDiscountCalculator(discountStrategies);

    expect(() => calculate(cart, { kind: 'vip', value: 10 })).toThrow('Unknown promo kind: vip');
    expect(() => calculate(cart, { kind: 'toString', value: 10 })).toThrow('Unknown promo kind: toString');
  });

  it('a new promo kind is one more entry, and the old ones keep working', () => {
    const withFirstOrder: DiscountStrategies = { ...discountStrategies, firstOrder: (c) => (c.subtotal >= 2000 ? 1000 : 0) };
    const calculate = createDiscountCalculator(withFirstOrder);

    expect(calculate(cart, { kind: 'firstOrder', value: 0 })).toEqual({ discount: 1000, total: 2999 });
    expect(calculate(cart, { kind: 'percent', value: 15 })).toEqual({ discount: 600, total: 3399 });
    expect(Object.keys(discountStrategies)).not.toContain('firstOrder');
  });

  it('the checkout summary works with the calculator', () => {
    const calculate = createDiscountCalculator(discountStrategies);

    expect(checkoutSummary({ subtotal: 9000, items: 3 }, { kind: 'bundle', value: 20 }, calculate)).toEqual([
      'Subtotal: $90.00',
      'Discount: -$18.00',
      'Total: $72.00',
    ]);
    expect(checkoutSummary(cart, null, calculate)).toEqual(['Subtotal: $39.99', 'Total: $39.99']);
  });
});
