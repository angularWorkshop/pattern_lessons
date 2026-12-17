import type { PaymentDetails, PaymentIntegration, Receipt } from './payment.js';

export async function payForCourse(
  integration: PaymentIntegration,
  amountCents: number,
  details: PaymentDetails,
): Promise<Receipt> {
  const errors = integration.createValidator().validate(details);
  if (errors.length > 0) {
    throw new Error(`Invalid payment details: ${errors.join('; ')}`);
  }
  const { id } = await integration.createProvider().charge(amountCents, details);
  return { paymentId: id, line: integration.createFormatter().format(amountCents, details) };
}
