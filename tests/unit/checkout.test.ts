import { readFileSync } from 'node:fs';
import { checkout } from '../../src/checkout.js';
import type { Cart, CheckoutDeps, Customer } from '../../src/types.js';

const customer: Customer = { id: 'u1', email: 'ann@example.com' };

const cart = (changes: Partial<Cart> = {}): Cart => ({
  items: [
    { courseId: 'ts', title: 'TypeScript', priceCents: 4900, quantity: 1 },
    { courseId: 'vue', title: 'Vue', priceCents: 2550, quantity: 2 },
  ],
  country: 'DE',
  ...changes,
});

const fakeDeps = () => {
  const deps = {
    orders: { create: vi.fn<CheckoutDeps['orders']['create']>(async () => ({ id: 'o-42' })) },
    mailer: { send: vi.fn<CheckoutDeps['mailer']['send']>(async () => undefined) },
  };
  return deps;
};

// Characterization tests: what checkout returns and calls before and after the split.
describe('checkout keeps its result', () => {
  it('returns the order id and the receipt', async () => {
    const result = await checkout(cart({ promoCode: 'STUDENT10' }), customer, fakeDeps());

    expect(result).toEqual({
      orderId: 'o-42',
      receipt: [
        'Order o-42',
        'TypeScript x1: $49.00',
        'Vue x2: $51.00',
        'Discount: -$10.00',
        'Tax: $17.10',
        'Total: $107.10',
      ].join('\n'),
    });
  });

  it('saves the order with the priced totals', async () => {
    const deps = fakeDeps();

    await checkout(cart({ promoCode: 'WELCOME500' }), customer, deps);

    expect(deps.orders.create).toHaveBeenCalledTimes(1);
    expect(deps.orders.create).toHaveBeenCalledWith({
      customerId: 'u1',
      items: cart().items,
      totals: { subtotal: 10000, discount: 500, tax: 1805, total: 11305 },
    });
  });

  it('sends the receipt once, after the order is saved', async () => {
    const deps = fakeDeps();
    const { receipt } = await checkout(cart({ country: 'US' }), customer, deps);

    expect(deps.mailer.send).toHaveBeenCalledTimes(1);
    expect(deps.mailer.send).toHaveBeenCalledWith('ann@example.com', 'Your order o-42', receipt);
    expect(deps.orders.create.mock.invocationCallOrder[0]!).toBeLessThan(deps.mailer.send.mock.invocationCallOrder[0]!);
  });

  it('a bad cart or promo code stops checkout before any call', async () => {
    const deps = fakeDeps();

    await expect(checkout(cart({ items: [] }), customer, deps)).rejects.toThrow('Cart is empty');
    await expect(checkout(cart({ promoCode: 'FREE' }), customer, deps)).rejects.toThrow('Unknown promo code: FREE');

    expect(deps.orders.create).not.toHaveBeenCalled();
    expect(deps.mailer.send).not.toHaveBeenCalled();
  });

  it('checkout.ts keeps only the order of steps', () => {
    const source = readFileSync(new URL('../../src/checkout.ts', import.meta.url), 'utf8');
    for (const detail of ['STUDENT10', '0.19', 'toFixed', 'isInteger']) expect(source).not.toContain(detail);
  });
});
