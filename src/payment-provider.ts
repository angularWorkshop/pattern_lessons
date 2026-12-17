export type PaymentResult =
  | { status: 'paid'; receiptId: string }
  | { status: 'redirect'; url: string };

export interface PaymentProvider {
  method: string;
  pay(amountRub: number, orderId: string): Promise<PaymentResult>;
}

export type ProviderCreator = () => PaymentProvider;

export interface PaymentProviderFactory {
  register(method: string, create: ProviderCreator): void;
  create(method: string): PaymentProvider;
  methods(): string[];
}
