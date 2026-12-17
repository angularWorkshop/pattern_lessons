import { createEnrollmentForm } from '../../src/enrollment-form.js';

describe('createEnrollmentForm', () => {
  it('starts on the free plan: no seats, no promo, nothing to pay', () => {
    const form = createEnrollmentForm();

    expect(form.plan.plan).toBe('free');
    expect(form.seats.visible).toBe(false);
    expect(form.promo.enabled).toBe(false);
    expect(form.summary.total).toBe(0);
  });

  it('the team plan shows seats and charges per seat', () => {
    const form = createEnrollmentForm();

    form.plan.select('team');
    expect(form.seats.visible).toBe(true);
    expect(form.promo.enabled).toBe(true);
    expect(form.summary.total).toBe(15);

    form.seats.change(4);
    expect(form.summary.total).toBe(60);
  });

  it('a known promo code gives its discount', () => {
    const form = createEnrollmentForm();
    form.plan.select('pro');

    form.promo.enter('spring10');

    expect(form.summary.total).toBe(18);
    expect(form.promo.error).toBeNull();
  });

  it('an unknown promo code shows an error and gives no discount', () => {
    const form = createEnrollmentForm();
    form.plan.select('pro');

    form.promo.enter('FREE100');

    expect(form.promo.error).toBe('Unknown promo code');
    expect(form.summary.total).toBe(20);
  });

  it('TEAM25 is rejected on pro and accepted after switching to team', () => {
    const form = createEnrollmentForm();
    form.plan.select('pro');
    form.promo.enter('TEAM25');
    expect(form.promo.error).toBe('TEAM25 is for team plans');
    expect(form.summary.total).toBe(20);

    form.plan.select('team');
    form.seats.change(3);

    expect(form.promo.error).toBeNull();
    expect(form.summary.total).toBe(33.75);
  });

  it('leaving the team plan drops the seats and recalculates the price', () => {
    const form = createEnrollmentForm();
    form.plan.select('team');
    form.seats.change(5);
    form.promo.enter('SPRING10');
    expect(form.summary.total).toBe(67.5);

    form.plan.select('pro');

    expect(form.seats.visible).toBe(false);
    expect(form.seats.seats).toBe(1);
    expect(form.summary.total).toBe(18);
  });

  it('back to free disables and clears the promo code', () => {
    const form = createEnrollmentForm();
    form.plan.select('pro');
    form.promo.enter('nope');

    form.plan.select('free');

    expect(form.promo).toMatchObject({ enabled: false, code: '', error: null });
    expect(form.summary.total).toBe(0);
  });

  it('two forms do not affect each other', () => {
    const first = createEnrollmentForm();
    const second = createEnrollmentForm();

    first.plan.select('team');
    first.seats.change(2);

    expect(second.seats.visible).toBe(false);
    expect(second.summary.total).toBe(0);
  });
});
