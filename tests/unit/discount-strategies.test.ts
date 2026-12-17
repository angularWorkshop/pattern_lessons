import { describe, expect, it } from 'vitest';
import { discountStrategies } from '../../src/discount-strategies';

const cart = { subtotal: 3999, items: 2 };

describe('discountStrategies', () => {
  it('has exactly the four promo kinds of the checkout', () => {
    expect(Object.keys(discountStrategies).sort()).toEqual(['bundle', 'fixed', 'percent', 'student']);
  });

  it('percent takes a share of the subtotal, rounded to a cent', () => {
    expect(discountStrategies.percent?.(cart, 15)).toBe(600);
    expect(discountStrategies.percent?.({ subtotal: 1000, items: 1 }, 10)).toBe(100);
  });

  it('fixed is the given amount', () => {
    expect(discountStrategies.fixed?.(cart, 500)).toBe(500);
  });

  it('student is 30% of the subtotal, but not more than the cap', () => {
    expect(discountStrategies.student?.({ subtotal: 1000, items: 1 }, 2000)).toBe(300);
    expect(discountStrategies.student?.({ subtotal: 10000, items: 1 }, 2000)).toBe(2000);
  });

  it('bundle works from three items', () => {
    expect(discountStrategies.bundle?.({ subtotal: 9000, items: 2 }, 20)).toBe(0);
    expect(discountStrategies.bundle?.({ subtotal: 9000, items: 3 }, 20)).toBe(1800);
  });
});
