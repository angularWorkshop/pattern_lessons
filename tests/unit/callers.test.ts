import { cartSummary } from '../../src/cart-summary';
import { courseCardPrice } from '../../src/course-card';

describe('courseCardPrice', () => {
  it('shows only the current price when there is no discount', () => {
    expect(courseCardPrice({ title: 'Patterns', priceKopecks: 1299050 })).toEqual({
      current: '12 990,50 ₽',
      old: null,
    });
    expect(courseCardPrice({ title: 'Patterns', priceKopecks: 1299000, discountPercent: 0 })).toEqual({
      current: '12 990 ₽',
      old: null,
    });
  });

  it('shows the discounted price with kopecks and the old price in whole rubles', () => {
    expect(courseCardPrice({ title: 'Patterns', priceKopecks: 1299050, discountPercent: 15 })).toEqual({
      current: '11 041,93 ₽',
      old: '12 991 ₽',
    });
  });
});

describe('cartSummary', () => {
  it('counts courses and sums their prices', () => {
    const items = [
      { title: 'Patterns', priceKopecks: 1299050 },
      { title: 'TypeScript', priceKopecks: 1299000 },
    ];
    expect(cartSummary(items)).toBe('2 courses, total 25 980,50 ₽');
    expect(cartSummary([{ title: 'Intro', priceKopecks: 0 }])).toBe('1 course, total Free');
    expect(cartSummary([])).toBe('Cart is empty');
  });

  it('keeps kopecks in the total after a discounted card was shown', () => {
    courseCardPrice({ title: 'Patterns', priceKopecks: 1299050, discountPercent: 15 });
    expect(cartSummary([{ title: 'Patterns', priceKopecks: 1299050 }])).toBe('1 course, total 12 990,50 ₽');
  });
});
