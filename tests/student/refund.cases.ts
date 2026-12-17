import type { RefundCalculator, RefundRequest } from '../../src/refund.js';
import type { StudentCase } from '../student-case.js';

const request = (changes: Partial<RefundRequest>): RefundRequest => ({
  plan: 'monthly',
  pricePaid: 1000,
  daysSincePurchase: 0,
  lessonsCompleted: 0,
  promo: false,
  ...changes,
});

export const cases: StudentCase<RefundCalculator>[] = [
  {
    name: 'monthly: full refund up to day 7 inclusive, nothing after',
    run: (calculateRefund) => {
      expect(calculateRefund(request({ daysSincePurchase: 7 }))).toBe(1000);
      expect(calculateRefund(request({ daysSincePurchase: 8 }))).toBe(0);
    },
  },
  {
    name: 'promo purchases are never refunded',
    run: (calculateRefund) => {
      expect(calculateRefund(request({ promo: true }))).toBe(0);
      expect(calculateRefund(request({ plan: 'yearly', promo: true, pricePaid: 12000 }))).toBe(0);
    },
  },
  {
    name: 'lifetime: full refund within 14 days and fewer than 3 lessons',
    run: (calculateRefund) => {
      const lifetime = (changes: Partial<RefundRequest>) => request({ plan: 'lifetime', pricePaid: 30000, ...changes });
      expect(calculateRefund(lifetime({ daysSincePurchase: 14, lessonsCompleted: 2 }))).toBe(30000);
      expect(calculateRefund(lifetime({ daysSincePurchase: 14, lessonsCompleted: 3 }))).toBe(0);
      expect(calculateRefund(lifetime({ daysSincePurchase: 15, lessonsCompleted: 0 }))).toBe(0);
    },
  },
  {
    name: 'yearly: full refund up to day 30',
    run: (calculateRefund) => {
      expect(calculateRefund(request({ plan: 'yearly', pricePaid: 36500, daysSincePurchase: 30 }))).toBe(36500);
    },
  },
  {
    name: 'yearly: after day 30 the unused part minus a 500 fee, nothing from day 365',
    run: (calculateRefund) => {
      expect(calculateRefund(request({ plan: 'yearly', pricePaid: 36500, daysSincePurchase: 65 }))).toBe(29500);
      expect(calculateRefund(request({ plan: 'yearly', pricePaid: 36500, daysSincePurchase: 360 }))).toBe(0);
      expect(calculateRefund(request({ plan: 'yearly', pricePaid: 36500, daysSincePurchase: 365 }))).toBe(0);
    },
  },
  {
    name: 'negative days are an error',
    run: (calculateRefund) => {
      expect(() => calculateRefund(request({ daysSincePurchase: -1 }))).toThrow('daysSincePurchase cannot be negative');
    },
  },
];
