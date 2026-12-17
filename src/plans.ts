export type Plan = 'free' | 'pro' | 'team';

// Monthly price per seat, in dollars.
export const PRICES: Record<Plan, number> = { free: 0, pro: 20, team: 15 };

// Promo code -> discount in percent. TEAM25 works only on the team plan.
export const PROMO_CODES: Record<string, number> = { SPRING10: 10, TEAM25: 25 };

export type FormEvent =
  | { type: 'plan-changed'; plan: Plan }
  | { type: 'seats-changed'; seats: number }
  | { type: 'promo-changed'; code: string };

export interface FormMediator {
  notify(event: FormEvent): void;
}
