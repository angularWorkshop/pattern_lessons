import { payForCourse } from '../../src/checkout.js';
import { createCardIntegration, createInvoiceIntegration } from '../../src/integrations.js';
import type { PaymentApi, PaymentIntegration } from '../../src/payment.js';

function fakeApi(id = 'pay-1') {
  const post = vi.fn(async (_path: string, _body: Record<string, unknown>) => ({ id }));
  const api: PaymentApi = { post };
  return { api, post };
}

function walletIntegration(errors: string[] = []) {
  const validate = vi.fn(() => errors);
  const charge = vi.fn(async () => ({ id: 'w-9' }));
  const format = vi.fn((amountCents: number) => `Wallet: ${amountCents}`);
  const integration: PaymentIntegration = {
    method: 'wallet',
    createValidator: () => ({ validate }),
    createProvider: () => ({ charge }),
    createFormatter: () => ({ format }),
  };
  return { integration, validate, charge, format };
}

describe('payForCourse', () => {
  it('pays by card and returns the payment id and the receipt line', async () => {
    const { api, post } = fakeApi('ch_1');
    const receipt = await payForCourse(createCardIntegration(api), 4900, {
      cardNumber: '4000 0000 0000 0077',
      expiry: '01/28',
    });
    expect(receipt).toEqual({ paymentId: 'ch_1', line: 'Card ending 0077: 49.00 USD' });
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('pays by invoice with the same checkout code', async () => {
    const { api, post } = fakeApi('inv_1');
    const receipt = await payForCourse(createInvoiceIntegration(api), 120000, {
      companyName: 'Acme Learning',
      taxId: '1234567890',
    });
    expect(receipt).toEqual({ paymentId: 'inv_1', line: 'Invoice for Acme Learning: 1200.00 USD' });
    expect(post).toHaveBeenCalledWith('/invoices', expect.objectContaining({ amount: '1200.00' }));
  });

  it('invalid details are an error with every problem, and nothing is charged', async () => {
    const { api, post } = fakeApi();
    await expect(payForCourse(createCardIntegration(api), 4900, { cardNumber: '42', expiry: '' })).rejects.toThrow(
      'Invalid payment details: Card number must have 16 digits; Expiry must look like MM/YY',
    );
    expect(post).not.toHaveBeenCalled();
  });

  it('works with an integration written in the test: validate, then charge, then format', async () => {
    const { integration, validate, charge, format } = walletIntegration();
    const details = { phone: '+100000000' };
    await expect(payForCourse(integration, 700, details)).resolves.toEqual({ paymentId: 'w-9', line: 'Wallet: 700' });
    expect(validate).toHaveBeenCalledWith(details);
    expect(charge).toHaveBeenCalledWith(700, details);
    expect(format).toHaveBeenCalledWith(700, details);
    const order = [validate, charge, format].map((fn) => fn.mock.invocationCallOrder[0] ?? 0);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(charge).toHaveBeenCalledTimes(1);
  });

  it('errors from the validator of the given integration stop the payment', async () => {
    const { integration, charge, format } = walletIntegration(['Phone is required']);
    await expect(payForCourse(integration, 700, {})).rejects.toThrow('Invalid payment details: Phone is required');
    expect(charge).not.toHaveBeenCalled();
    expect(format).not.toHaveBeenCalled();
  });

  it('a failed charge rejects with the api error and no receipt is formatted', async () => {
    const { integration, charge, format } = walletIntegration();
    charge.mockRejectedValueOnce(new Error('Card declined'));
    await expect(payForCourse(integration, 700, {})).rejects.toThrow('Card declined');
    expect(format).not.toHaveBeenCalled();
  });
});
