import { formatAmount, toDecimal } from './money.js';
import type { PaymentApi, PaymentDetails, PaymentIntegration } from './payment.js';

function field(details: PaymentDetails, name: string): string {
  return (details[name] ?? '').trim();
}

function cardDigits(details: PaymentDetails): string {
  return field(details, 'cardNumber').replace(/\s/g, '');
}

export function createCardIntegration(api: PaymentApi): PaymentIntegration {
  return {
    method: 'card',
    createValidator: () => ({
      validate(details) {
        const errors: string[] = [];
        if (!/^\d{16}$/.test(cardDigits(details))) {
          errors.push('Card number must have 16 digits');
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(field(details, 'expiry'))) {
          errors.push('Expiry must look like MM/YY');
        }
        return errors;
      },
    }),
    createProvider: () => ({
      charge: (amountCents, details) => api.post('/card/charges', { amountCents, cardNumber: cardDigits(details) }),
    }),
    createFormatter: () => ({
      format: (amountCents, details) => `Card ending ${cardDigits(details).slice(-4)}: ${formatAmount(amountCents)}`,
    }),
  };
}

export function createInvoiceIntegration(api: PaymentApi): PaymentIntegration {
  return {
    method: 'invoice',
    createValidator: () => ({
      validate(details) {
        const errors: string[] = [];
        if (field(details, 'companyName') === '') {
          errors.push('Company name is required');
        }
        if (!/^\d{10}$/.test(field(details, 'taxId'))) {
          errors.push('Tax ID must have 10 digits');
        }
        return errors;
      },
    }),
    createProvider: () => ({
      charge: (amountCents, details) =>
        api.post('/invoices', {
          amount: toDecimal(amountCents),
          currency: 'USD',
          companyName: field(details, 'companyName'),
          taxId: field(details, 'taxId'),
        }),
    }),
    createFormatter: () => ({
      format: (amountCents, details) => `Invoice for ${field(details, 'companyName')}: ${formatAmount(amountCents)}`,
    }),
  };
}
