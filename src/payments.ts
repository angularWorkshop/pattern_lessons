import { createPaymentProviderFactory } from './payment-factory.js';
import type { PaymentProviderFactory } from './payment-provider.js';

// TODO: the one list of payment methods the app supports: card, sbp, installments.
export function createPayments(): PaymentProviderFactory {
  return createPaymentProviderFactory();
}
