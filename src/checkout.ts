import type { PaymentDetails, PaymentIntegration, Receipt } from './payment.js';

// TODO: pay for a course through the parts of the given integration and return the receipt.
export async function payForCourse(
  integration: PaymentIntegration,
  amountCents: number,
  details: PaymentDetails,
): Promise<Receipt> {
  throw new Error(`Not implemented: pay ${amountCents} by ${integration.method} (${Object.keys(details).length} fields)`);
}
