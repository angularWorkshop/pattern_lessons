import { PlanPicker, PriceSummary, PromoField, SeatsField } from './fields.js';
import type { FormMediator } from './plans.js';

export interface EnrollmentForm {
  plan: PlanPicker;
  seats: SeatsField;
  promo: PromoField;
  summary: PriceSummary;
}

// TODO: turn this function into the mediator of the form: the fields report their changes here,
// and the rules (what the plan shows, which promo code works, the price) live here.
export function createEnrollmentForm(): EnrollmentForm {
  const mediator: FormMediator = { notify() {} };
  const form = {
    plan: new PlanPicker(mediator),
    seats: new SeatsField(mediator),
    promo: new PromoField(mediator),
    summary: new PriceSummary(),
  };
  form.plan.form = form;
  form.seats.form = form;
  form.promo.form = form;
  form.summary.form = form;
  return form;
}
