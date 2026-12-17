import type { Subscription } from './types';

export type DiscountRule = (basePrice: number) => number;

export type DiscountRules = Readonly<Record<string, DiscountRule>>;

export const discountRules: DiscountRules = {
  monthly: (basePrice) => basePrice,
  yearly: (basePrice) => Math.round(basePrice * 0.8),
  student: (basePrice) => Math.round(basePrice * 0.5),
};

export function renewalPrice(
  subscription: Pick<Subscription, 'plan' | 'basePrice'>,
  rules: DiscountRules = discountRules,
): number {
  const rule = rules[subscription.plan];
  if (!rule) {
    throw new Error(`No discount rule for plan: ${subscription.plan}`);
  }
  return rule(subscription.basePrice);
}
