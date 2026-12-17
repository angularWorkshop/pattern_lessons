import type { PaymentProvider } from '../payment-provider.js';

export function createSbpProvider(): PaymentProvider {
  return {
    method: 'sbp',
    async pay(amountRub, orderId) {
      return { status: 'redirect', url: `https://qr.example/sbp/${orderId}?sum=${amountRub}` };
    },
  };
}
