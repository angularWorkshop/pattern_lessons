import type { PaymentProvider, PaymentProviderFactory } from './payment-provider.js';
import { createCardProvider } from './providers/card.js';
import { createSbpProvider } from './providers/sbp.js';

// TODO: every new payment method means a new case here and a new import.
// Make the factory keep a list of registered methods and know no concrete provider.
export function createPaymentProviderFactory(): PaymentProviderFactory {
  return {
    register() {
      throw new Error('Not implemented: register');
    },
    create(method): PaymentProvider {
      switch (method) {
        case 'card':
          return createCardProvider();
        case 'sbp':
          return createSbpProvider();
        default:
          throw new Error(`Unknown payment method: ${method}`);
      }
    },
    methods: () => ['card', 'sbp'],
  };
}
