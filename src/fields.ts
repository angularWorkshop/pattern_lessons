import { PRICES, PROMO_CODES, type FormMediator, type Plan } from './plans.js';

// TODO: every field below reaches into its neighbors through `form`, so none of them works alone.
// Make each field talk only to its mediator, and move the rules of the form to src/enrollment-form.ts.

interface Neighbors {
  plan: PlanPicker;
  seats: SeatsField;
  promo: PromoField;
  summary: PriceSummary;
}

export class PlanPicker {
  plan: Plan = 'free';
  form!: Neighbors;

  constructor(private readonly mediator: FormMediator) {}

  select(plan: Plan): void {
    if (plan === this.plan) return;
    this.plan = plan;
    if (plan === 'team') this.form.seats.show();
    else this.form.seats.hide();
    if (plan === 'free') this.form.promo.disable();
    else this.form.promo.enable();
    this.form.summary.recalculate();
  }
}

export class SeatsField {
  visible = false;
  seats = 1;
  form!: Neighbors;

  constructor(private readonly mediator: FormMediator) {}

  change(seats: number): void {
    if (!Number.isInteger(seats) || seats < 1 || seats === this.seats) return;
    this.seats = seats;
    this.form.summary.recalculate();
  }

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
    this.seats = 1;
  }
}

export class PromoField {
  enabled = false;
  code = '';
  error: string | null = null;
  form!: Neighbors;

  constructor(private readonly mediator: FormMediator) {}

  enter(code: string): void {
    this.code = code.trim().toUpperCase();
    this.form.summary.recalculate();
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
    this.code = '';
    this.error = null;
  }

  accept(): void {
    this.error = null;
  }

  reject(message: string): void {
    this.error = message;
  }
}

export class PriceSummary {
  total = 0;
  form!: Neighbors;

  show(total: number): void {
    this.total = total;
  }

  recalculate(): void {
    const { plan, seats, promo } = this.form;
    let percent = 0;
    if (promo.enabled && promo.code !== '') {
      const known = PROMO_CODES[promo.code];
      if (known === undefined) promo.reject('Unknown promo code');
      else if (promo.code === 'TEAM25' && plan.plan !== 'team') promo.reject('TEAM25 is for team plans');
      else {
        promo.accept();
        percent = known;
      }
    } else {
      promo.accept();
    }
    this.show(Math.round(PRICES[plan.plan] * seats.seats * (100 - percent)) / 100);
  }
}
