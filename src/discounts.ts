import type { Subscription } from './types';

export type DiscountRule = (basePrice: number) => number;

export type DiscountRules = Readonly<Record<string, DiscountRule>>;

// TODO: the student plan (50% off) is due now and a team plan next month.
// Make a new plan a new entry here, so that renewalPrice does not change again.
export const discountRules: DiscountRules = {};

export function renewalPrice(
  subscription: Pick<Subscription, 'plan' | 'basePrice'>,
  rules: DiscountRules = discountRules,
): number {
  if (subscription.plan === 'yearly') {
    return Math.round(subscription.basePrice * 0.8);
  }
  return subscription.basePrice;
}
