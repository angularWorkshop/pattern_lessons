import { createPaymentProviderFactory } from './payment-factory.js';
import type { PaymentProviderFactory } from './payment-provider.js';
import { createCardProvider } from './providers/card.js';
import { createInstallmentsProvider } from './providers/installments.js';
import { createSbpProvider } from './providers/sbp.js';

// The one list of payment methods the app supports.
export function createPayments(): PaymentProviderFactory {
  const payments = createPaymentProviderFactory();
  payments.register('card', createCardProvider);
  payments.register('sbp', createSbpProvider);
  payments.register('installments', createInstallmentsProvider);
  return payments;
}
