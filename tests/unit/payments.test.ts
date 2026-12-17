import { createCheckout } from '../../src/checkout.js';
import { createPaymentProviderFactory } from '../../src/payment-factory.js';
import type { PaymentProvider } from '../../src/payment-provider.js';
import { createPayments } from '../../src/payments.js';
import { createInstallmentsProvider } from '../../src/providers/installments.js';

const fakeProvider = (method: string): PaymentProvider => ({
  method,
  pay: async (_amount, orderId) => ({ status: 'paid', receiptId: `${method}-${orderId}` }),
});

describe('payment provider factory', () => {
  it('a new factory knows no methods at all', () => {
    const factory = createPaymentProviderFactory();

    expect(factory.methods()).toEqual([]);
    expect(() => factory.create('card')).toThrow('Unknown payment method: card');
  });

  it('creates a provider with the creator registered for the method', async () => {
    const factory = createPaymentProviderFactory();
    factory.register('wallet', () => fakeProvider('wallet'));

    const provider = factory.create('wallet');

    expect(provider.method).toBe('wallet');
    expect(await provider.pay(500, 'o1')).toEqual({ status: 'paid', receiptId: 'wallet-o1' });
  });

  it('calls the creator only when a provider is needed, and every time anew', () => {
    const factory = createPaymentProviderFactory();
    const create = vi.fn(() => fakeProvider('wallet'));

    factory.register('wallet', create);
    expect(create).not.toHaveBeenCalled();

    const first = factory.create('wallet');
    const second = factory.create('wallet');
    expect(create).toHaveBeenCalledTimes(2);
    expect(first).not.toBe(second);
  });

  it('an unknown method is an error with its name', () => {
    const factory = createPaymentProviderFactory();
    factory.register('wallet', () => fakeProvider('wallet'));

    expect(() => factory.create('crypto')).toThrow('Unknown payment method: crypto');
  });

  it('registering the same method twice is an error, the first creator stays', () => {
    const factory = createPaymentProviderFactory();
    factory.register('wallet', () => fakeProvider('wallet'));

    expect(() => factory.register('wallet', () => fakeProvider('other'))).toThrow(
      'Payment method already registered: wallet',
    );
    expect(factory.create('wallet').method).toBe('wallet');
  });

  it('a provider that reports another method is an error', () => {
    const factory = createPaymentProviderFactory();
    factory.register('card', () => fakeProvider('sbp'));

    expect(() => factory.create('card')).toThrow('Provider for card reports method sbp');
  });

  it('lists methods in registration order', () => {
    const factory = createPaymentProviderFactory();
    factory.register('wallet', () => fakeProvider('wallet'));
    factory.register('apple', () => fakeProvider('apple'));

    expect(factory.methods()).toEqual(['wallet', 'apple']);
  });

  it('two factories do not share registrations', () => {
    const first = createPaymentProviderFactory();
    const second = createPaymentProviderFactory();
    first.register('wallet', () => fakeProvider('wallet'));

    expect(second.methods()).toEqual([]);
    expect(() => second.register('wallet', () => fakeProvider('wallet'))).not.toThrow();
  });
});

describe('installments provider', () => {
  it('is the installments method', () => {
    expect(createInstallmentsProvider().method).toBe('installments');
  });

  it('refuses orders below 3000 ₽', async () => {
    await expect(createInstallmentsProvider().pay(2999, 'o1')).rejects.toThrow('Installments start from 3000 ₽');
  });

  it('6 months from 3000 ₽, 12 months from 30000 ₽', async () => {
    const provider = createInstallmentsProvider();

    expect(await provider.pay(3000, 'o1')).toEqual({ status: 'redirect', url: 'https://pay.example/installments/o1?months=6' });
    expect(await provider.pay(29999, 'o2')).toEqual({ status: 'redirect', url: 'https://pay.example/installments/o2?months=6' });
    expect(await provider.pay(30000, 'o3')).toEqual({ status: 'redirect', url: 'https://pay.example/installments/o3?months=12' });
  });
});

describe('payments of the app', () => {
  it('registers card, sbp and installments in this order', () => {
    expect(createPayments().methods()).toEqual(['card', 'sbp', 'installments']);
  });

  it('the unchanged checkout pays with every method', async () => {
    const checkout = createCheckout(createPayments());

    expect(await checkout.pay({ id: 'o7', method: 'card', amountRub: 1990 })).toEqual({ status: 'paid', receiptId: 'card-o7' });
    expect(await checkout.pay({ id: 'o8', method: 'sbp', amountRub: 1990 })).toEqual({
      status: 'redirect',
      url: 'https://qr.example/sbp/o8?sum=1990',
    });
    expect(await checkout.pay({ id: 'o9', method: 'installments', amountRub: 45000 })).toEqual({
      status: 'redirect',
      url: 'https://pay.example/installments/o9?months=12',
    });
    await expect(checkout.pay({ id: 'o10', method: 'crypto', amountRub: 100 })).rejects.toThrow(
      'Unknown payment method: crypto',
    );
  });

  it('every call to createPayments gives its own factory', () => {
    const first = createPayments();
    first.register('wallet', () => fakeProvider('wallet'));

    expect(createPayments().methods()).toEqual(['card', 'sbp', 'installments']);
  });
});
