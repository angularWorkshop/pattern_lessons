import type { PaymentProvider, PaymentProviderFactory, ProviderCreator } from './payment-provider.js';

export function createPaymentProviderFactory(): PaymentProviderFactory {
  const creators = new Map<string, ProviderCreator>();
  return {
    register(method, create) {
      if (creators.has(method)) throw new Error(`Payment method already registered: ${method}`);
      creators.set(method, create);
    },
    create(method): PaymentProvider {
      const create = creators.get(method);
      if (!create) throw new Error(`Unknown payment method: ${method}`);
      const provider = create();
      if (provider.method !== method) throw new Error(`Provider for ${method} reports method ${provider.method}`);
      return provider;
    },
    methods: () => [...creators.keys()],
  };
}
