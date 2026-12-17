export type Country = 'US' | 'DE' | 'UK';

export interface CartItem {
  courseId: string;
  title: string;
  priceCents: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  country: Country;
  promoCode?: string;
}

export interface Customer {
  id: string;
  email: string;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

export interface OrderDraft {
  customerId: string;
  items: CartItem[];
  totals: OrderTotals;
}

export interface CheckoutDeps {
  orders: { create(draft: OrderDraft): Promise<{ id: string }> };
  mailer: { send(to: string, subject: string, body: string): Promise<void> };
}

export interface CheckoutResult {
  orderId: string;
  receipt: string;
}
