import type { FormMediator, Plan } from './plans.js';

export class PlanPicker {
  plan: Plan = 'free';

  constructor(private readonly mediator: FormMediator) {}

  select(plan: Plan): void {
    if (plan === this.plan) return;
    this.plan = plan;
    this.mediator.notify({ type: 'plan-changed', plan });
  }
}

export class SeatsField {
  visible = false;
  seats = 1;

  constructor(private readonly mediator: FormMediator) {}

  change(seats: number): void {
    if (!Number.isInteger(seats) || seats < 1 || seats === this.seats) return;
    this.seats = seats;
    this.mediator.notify({ type: 'seats-changed', seats });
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

  constructor(private readonly mediator: FormMediator) {}

  enter(code: string): void {
    this.code = code.trim().toUpperCase();
    this.mediator.notify({ type: 'promo-changed', code: this.code });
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

  show(total: number): void {
    this.total = total;
  }
}
