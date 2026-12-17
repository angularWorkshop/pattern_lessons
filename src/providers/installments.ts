import type { PaymentProvider } from '../payment-provider.js';

export function createInstallmentsProvider(): PaymentProvider {
  return {
    method: 'installments',
    async pay(amountRub, orderId) {
      if (amountRub < 3000) throw new Error('Installments start from 3000 ₽');
      const months = amountRub >= 30000 ? 12 : 6;
      return { status: 'redirect', url: `https://pay.example/installments/${orderId}?months=${months}` };
    },
  };
}
