export interface SubscriptionOrder {
  planId: string;
  seats: number;
  months: 1 | 12;
}

// One plan at the extension point: its id and how it prices an order (in cents).
export interface PricingPlan {
  id: string;
  price: (order: SubscriptionOrder) => number;
}

export interface Pricing {
  quote(order: SubscriptionOrder): number;
  planIds(): string[];
}
