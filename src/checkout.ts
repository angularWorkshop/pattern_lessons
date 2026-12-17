import type { PaymentProviderFactory, PaymentResult } from './payment-provider.js';

export interface Order {
  id: string;
  method: string;
  amountRub: number;
}

// The calling code. It knows the factory, not the providers, and does not change when a method is added.
export function createCheckout(providers: PaymentProviderFactory) {
  return {
    methods: () => providers.methods(),
    async pay(order: Order): Promise<PaymentResult> {
      if (order.amountRub <= 0) throw new Error('Nothing to pay');
      return providers.create(order.method).pay(order.amountRub, order.id);
    },
  };
}
