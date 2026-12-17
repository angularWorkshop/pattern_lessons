import { validateCart } from '../../src/cart-validation.js';
import { priceCart } from '../../src/pricing.js';
import { formatReceipt } from '../../src/receipt.js';
import type { Cart, CartItem } from '../../src/types.js';

const item = (changes: Partial<CartItem> = {}): CartItem => ({
  courseId: 'ts',
  title: 'TypeScript',
  priceCents: 4900,
  quantity: 1,
  ...changes,
});

const cart = (changes: Partial<Cart> = {}): Cart => ({ items: [item()], country: 'US', ...changes });

describe('validateCart', () => {
  it('accepts a normal cart and returns nothing', () => {
    expect(validateCart(cart())).toBeUndefined();
  });

  it('rejects an empty cart, a bad quantity and a negative price', () => {
    expect(() => validateCart(cart({ items: [] }))).toThrow('Cart is empty');
    expect(() => validateCart(cart({ items: [item(), item({ courseId: 'vue', quantity: 0 })] }))).toThrow(
      'Invalid quantity for vue',
    );
    expect(() => validateCart(cart({ items: [item({ quantity: 1.5 })] }))).toThrow('Invalid quantity for ts');
    expect(() => validateCart(cart({ items: [item({ priceCents: -1 })] }))).toThrow('Invalid price for ts');
  });
});

describe('priceCart', () => {
  it('sums the items without a promo code and adds no tax in the US', () => {
    expect(priceCart(cart({ items: [item(), item({ priceCents: 1000, quantity: 3 })] }))).toEqual({
      subtotal: 7900,
      discount: 0,
      tax: 0,
      total: 7900,
    });
  });

  it('applies STUDENT10 and the German tax after the discount', () => {
    expect(priceCart(cart({ promoCode: 'STUDENT10', country: 'DE' }))).toEqual({
      subtotal: 4900,
      discount: 490,
      tax: 838,
      total: 5248,
    });
  });

  it('WELCOME500 never takes more than the subtotal, UK tax is 20%', () => {
    expect(priceCart(cart({ items: [item({ priceCents: 300 })], promoCode: 'WELCOME500', country: 'UK' }))).toEqual({
      subtotal: 300,
      discount: 300,
      tax: 0,
      total: 0,
    });
    expect(priceCart(cart({ promoCode: 'WELCOME500', country: 'UK' })).tax).toBe(880);
  });

  it('rejects an unknown promo code', () => {
    expect(() => priceCart(cart({ promoCode: 'FREE' }))).toThrow('Unknown promo code: FREE');
  });
});

describe('formatReceipt', () => {
  it('writes one line per item and the totals, without a discount line when there is none', () => {
    expect(
      formatReceipt('o-1', [item(), item({ title: 'Vue', priceCents: 2550, quantity: 2 })], {
        subtotal: 10000,
        discount: 0,
        tax: 0,
        total: 10000,
      }),
    ).toBe(['Order o-1', 'TypeScript x1: $49.00', 'Vue x2: $51.00', 'Tax: $0.00', 'Total: $100.00'].join('\n'));
  });

  it('adds the discount line when there is a discount', () => {
    expect(formatReceipt('o-2', [item()], { subtotal: 4900, discount: 490, tax: 838, total: 5248 })).toBe(
      ['Order o-2', 'TypeScript x1: $49.00', 'Discount: -$4.90', 'Tax: $8.38', 'Total: $52.48'].join('\n'),
    );
  });
});
