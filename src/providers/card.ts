import type { PaymentProvider } from '../payment-provider.js';

export function createCardProvider(): PaymentProvider {
  return {
    method: 'card',
    async pay(_amountRub, orderId) {
      return { status: 'paid', receiptId: `card-${orderId}` };
    },
  };
}
