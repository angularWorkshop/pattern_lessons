import { PlanPicker, PriceSummary, PromoField, SeatsField } from './fields.js';
import { PRICES, PROMO_CODES, type FormEvent, type FormMediator } from './plans.js';

export interface EnrollmentForm {
  plan: PlanPicker;
  seats: SeatsField;
  promo: PromoField;
  summary: PriceSummary;
}

export function createEnrollmentForm(): EnrollmentForm {
  const mediator: FormMediator = {
    notify(event: FormEvent) {
      if (event.type === 'plan-changed') applyPlan();
      update();
    },
  };

  const plan = new PlanPicker(mediator);
  const seats = new SeatsField(mediator);
  const promo = new PromoField(mediator);
  const summary = new PriceSummary();

  function applyPlan(): void {
    if (plan.plan === 'team') seats.show();
    else seats.hide();
    if (plan.plan === 'free') promo.disable();
    else promo.enable();
  }

  function discount(): number {
    if (!promo.enabled || promo.code === '') {
      promo.accept();
      return 0;
    }
    const percent = PROMO_CODES[promo.code];
    if (percent === undefined) {
      promo.reject('Unknown promo code');
      return 0;
    }
    if (promo.code === 'TEAM25' && plan.plan !== 'team') {
      promo.reject('TEAM25 is for team plans');
      return 0;
    }
    promo.accept();
    return percent;
  }

  function update(): void {
    const full = PRICES[plan.plan] * seats.seats;
    summary.show(Math.round(full * (100 - discount())) / 100);
  }

  return { plan, seats, promo, summary };
}
