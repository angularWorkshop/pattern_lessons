export interface Cart {
  subtotal: number;
  items: number;
}

export interface Promo {
  kind: string;
  value: number;
}

export interface Priced {
  discount: number;
  total: number;
}

export type DiscountStrategy = (cart: Cart, value: number) => number;

export type DiscountStrategies = Record<string, DiscountStrategy>;

export type CalculateDiscount = (cart: Cart, promo: Promo | null) => Priced;

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
