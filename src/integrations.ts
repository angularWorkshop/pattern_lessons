import type { PaymentApi, PaymentIntegration } from './payment.js';

// TODO: the card family. Its validator, provider and formatter all work with the card fields,
// and the provider sends payments only to the api passed here.
export function createCardIntegration(api: PaymentApi): PaymentIntegration {
  throw new Error(`Not implemented: card integration (api ${typeof api})`);
}

// TODO: the invoice family for companies, built the same way.
export function createInvoiceIntegration(api: PaymentApi): PaymentIntegration {
  throw new Error(`Not implemented: invoice integration (api ${typeof api})`);
}
