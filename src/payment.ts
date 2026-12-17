export type PaymentDetails = Readonly<Record<string, string>>;

export interface PaymentApi {
  post(path: string, body: Record<string, unknown>): Promise<{ id: string }>;
}

export interface PaymentValidator {
  validate(details: PaymentDetails): string[];
}

export interface PaymentProvider {
  charge(amountCents: number, details: PaymentDetails): Promise<{ id: string }>;
}

export interface ReceiptFormatter {
  format(amountCents: number, details: PaymentDetails): string;
}

export interface PaymentIntegration {
  readonly method: string;
  createValidator(): PaymentValidator;
  createProvider(): PaymentProvider;
  createFormatter(): ReceiptFormatter;
}

export interface Receipt {
  paymentId: string;
  line: string;
}
