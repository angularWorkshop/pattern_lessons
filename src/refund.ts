export type Plan = 'monthly' | 'yearly' | 'lifetime';

export interface RefundRequest {
  plan: Plan;
  // What the student paid, in cents.
  pricePaid: number;
  daysSincePurchase: number;
  lessonsCompleted: number;
  promo: boolean;
}

export type RefundCalculator = (request: RefundRequest) => number;

const YEARLY_FEE = 500;

// Old refund rules of the subscription page. Nobody remembers why some of them look the way they do,
// so before anyone changes this function its current behavior has to be pinned down by checks.
export function calculateRefund(request: RefundRequest): number {
  if (request.daysSincePurchase < 0) throw new Error('daysSincePurchase cannot be negative');
  if (request.promo) return 0;
  if (request.plan === 'monthly') {
    return request.daysSincePurchase <= 7 ? request.pricePaid : 0;
  }
  if (request.plan === 'lifetime') {
    return request.daysSincePurchase <= 14 && request.lessonsCompleted < 3 ? request.pricePaid : 0;
  }
  if (request.daysSincePurchase <= 30) return request.pricePaid;
  if (request.daysSincePurchase >= 365) return 0;
  const unused = Math.floor((request.pricePaid * (365 - request.daysSincePurchase)) / 365);
  return Math.max(unused - YEARLY_FEE, 0);
}
