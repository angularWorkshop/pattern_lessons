import { createCardIntegration, createInvoiceIntegration } from '../../src/integrations.js';
import type { PaymentApi } from '../../src/payment.js';

function fakeApi(id = 'pay-1') {
  const post = vi.fn(async (_path: string, _body: Record<string, unknown>) => ({ id }));
  const api: PaymentApi = { post };
  return { api, post };
}

const card = { cardNumber: '4242 4242 4242 4242', expiry: '09/27' };
const invoice = { companyName: ' Acme Learning ', taxId: '1234567890' };

describe('card integration', () => {
  it('is the card method, and its validator accepts a card number with spaces', () => {
    expect(createCardIntegration(fakeApi().api).method).toBe('card');
    expect(createCardIntegration(fakeApi().api).createValidator().validate(card)).toEqual([]);
  });

  it('the validator lists every problem in order', () => {
    const validator = createCardIntegration(fakeApi().api).createValidator();
    expect(validator.validate({ cardNumber: '4242 4242', expiry: '13/27' })).toEqual([
      'Card number must have 16 digits',
      'Expiry must look like MM/YY',
    ]);
    expect(validator.validate({})).toEqual(['Card number must have 16 digits', 'Expiry must look like MM/YY']);
    expect(validator.validate({ cardNumber: '4242424242424242', expiry: '9/27' })).toEqual([
      'Expiry must look like MM/YY',
    ]);
  });

  it('the provider posts the amount in cents and the card digits to /card/charges', async () => {
    const { api, post } = fakeApi('ch_7');
    await expect(createCardIntegration(api).createProvider().charge(1250, card)).resolves.toEqual({ id: 'ch_7' });
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/card/charges', { amountCents: 1250, cardNumber: '4242424242424242' });
  });

  it('the formatter shows the last four digits and the amount', () => {
    const formatter = createCardIntegration(fakeApi().api).createFormatter();
    expect(formatter.format(1250, card)).toBe('Card ending 4242: 12.50 USD');
  });
});

describe('invoice integration', () => {
  it('is the invoice method, and its validator checks the company name and a 10-digit tax ID', () => {
    expect(createInvoiceIntegration(fakeApi().api).method).toBe('invoice');
    const validator = createInvoiceIntegration(fakeApi().api).createValidator();
    expect(validator.validate(invoice)).toEqual([]);
    expect(validator.validate({ companyName: '   ', taxId: '12345' })).toEqual([
      'Company name is required',
      'Tax ID must have 10 digits',
    ]);
    expect(validator.validate({ companyName: 'Acme' })).toEqual(['Tax ID must have 10 digits']);
  });

  it('the provider posts a decimal amount, the currency and the company to /invoices', async () => {
    const { api, post } = fakeApi('inv_3');
    await expect(createInvoiceIntegration(api).createProvider().charge(99900, invoice)).resolves.toEqual({
      id: 'inv_3',
    });
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/invoices', {
      amount: '999.00',
      currency: 'USD',
      companyName: 'Acme Learning',
      taxId: '1234567890',
    });
  });

  it('the formatter names the company and the amount', () => {
    const formatter = createInvoiceIntegration(fakeApi().api).createFormatter();
    expect(formatter.format(99900, invoice)).toBe('Invoice for Acme Learning: 999.00 USD');
  });
});

describe('one api per integration', () => {
  it('two integrations made with different apis each send only to their own api', async () => {
    const first = fakeApi('a');
    const second = fakeApi('b');
    const cardA = createCardIntegration(first.api);
    const invoiceB = createInvoiceIntegration(second.api);
    await cardA.createProvider().charge(100, card);
    await invoiceB.createProvider().charge(200, invoice);
    await cardA.createProvider().charge(300, card);
    expect(first.post.mock.calls.map(([path]) => path)).toEqual(['/card/charges', '/card/charges']);
    expect(second.post.mock.calls.map(([path]) => path)).toEqual(['/invoices']);
  });

  it('creating an integration and its parts sends nothing', () => {
    const { api, post } = fakeApi();
    for (const integration of [createCardIntegration(api), createInvoiceIntegration(api)]) {
      integration.createValidator().validate(card);
      integration.createProvider();
      integration.createFormatter().format(100, card);
    }
    expect(post).not.toHaveBeenCalled();
  });
});
