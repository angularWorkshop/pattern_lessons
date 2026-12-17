import { calculateRefund, type RefundCalculator } from '../../../src/refund.js';

// Broken versions of calculateRefund. Each has one real bug; your checks must catch every one.

export const monthlyLastDayLost: RefundCalculator = (request) =>
  request.plan === 'monthly' && request.daysSincePurchase === 7 && !request.promo ? 0 : calculateRefund(request);

export const promoRefunded: RefundCalculator = (request) => calculateRefund({ ...request, promo: false });

export const yearlyWithoutFee: RefundCalculator = (request) => {
  const days = request.daysSincePurchase;
  if (request.plan !== 'yearly' || request.promo || days <= 30 || days >= 365) return calculateRefund(request);
  return Math.floor((request.pricePaid * (365 - days)) / 365);
};

export const lifetimeAllowsThreeLessons: RefundCalculator = (request) =>
  request.plan === 'lifetime' && request.lessonsCompleted === 3
    ? calculateRefund({ ...request, lessonsCompleted: 2 })
    : calculateRefund(request);

export const negativeDaysAccepted: RefundCalculator = (request) =>
  request.daysSincePurchase < 0 ? 0 : calculateRefund(request);
