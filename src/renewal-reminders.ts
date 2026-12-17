import { discountRules, renewalPrice, type DiscountRules } from './discounts';
import { daysUntilRenewal } from './renewal-date';
import type { Notifier, Subscription } from './types';

export const REMINDER_DAYS = 3;

function subjectFor(days: number): string {
  if (days === 0) return 'Your subscription renews today';
  if (days === 1) return 'Your subscription renews tomorrow';
  return `Your subscription renews in ${days} days`;
}

export async function sendRenewalReminders(
  subscriptions: Subscription[],
  notifier: Notifier,
  today: Date,
  rules: DiscountRules = discountRules,
): Promise<string[]> {
  const reminded: string[] = [];
  for (const subscription of subscriptions) {
    const days = daysUntilRenewal(subscription.renewsAt, today);
    if (days < 0 || days > REMINDER_DAYS) continue;
    await notifier.send({
      userId: subscription.userId,
      subject: subjectFor(days),
      body: `Next payment: ${renewalPrice(subscription, rules)} RUB`,
      urgent: days <= 1,
    });
    reminded.push(subscription.id);
  }
  return reminded;
}
