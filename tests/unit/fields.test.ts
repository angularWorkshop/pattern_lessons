import { PlanPicker, PriceSummary, PromoField, SeatsField } from '../../src/fields.js';
import { createEnrollmentForm } from '../../src/enrollment-form.js';

const spyMediator = () => ({ notify: vi.fn() });

describe('form fields on their own', () => {
  it('PlanPicker works with only a mediator and reports a new plan once', () => {
    const mediator = spyMediator();
    const picker = new PlanPicker(mediator);

    picker.select('team');
    picker.select('team');

    expect(picker.plan).toBe('team');
    expect(mediator.notify).toHaveBeenCalledTimes(1);
    expect(mediator.notify).toHaveBeenCalledWith({ type: 'plan-changed', plan: 'team' });
  });

  it('SeatsField reports a valid seat count and ignores invalid ones; show and hide are silent', () => {
    const mediator = spyMediator();
    const seats = new SeatsField(mediator);

    seats.show();
    seats.change(4);
    seats.change(0);
    seats.change(2.5);
    expect(seats.seats).toBe(4);
    seats.hide();

    expect(seats.visible).toBe(false);
    expect(seats.seats).toBe(1);
    expect(mediator.notify).toHaveBeenCalledTimes(1);
    expect(mediator.notify).toHaveBeenCalledWith({ type: 'seats-changed', seats: 4 });
  });

  it('PromoField normalizes the code and reports it; disable clears it silently', () => {
    const mediator = spyMediator();
    const promo = new PromoField(mediator);
    promo.enable();

    promo.enter(' spring10 ');
    expect(promo.code).toBe('SPRING10');
    expect(mediator.notify).toHaveBeenCalledWith({ type: 'promo-changed', code: 'SPRING10' });

    promo.reject('Unknown promo code');
    promo.disable();
    expect(promo).toMatchObject({ enabled: false, code: '', error: null });
    expect(mediator.notify).toHaveBeenCalledTimes(1);
  });

  it('no field of the form keeps a reference to another field', () => {
    const form = createEnrollmentForm();
    const fields: object[] = [form.plan, form.seats, form.promo, form.summary];

    for (const field of fields) {
      const values = Object.values(field).flatMap((value) =>
        value && typeof value === 'object' ? [value, ...Object.values(value)] : [value],
      );
      for (const other of fields) {
        if (other !== field) expect(values).not.toContain(other);
      }
    }
    expect(new PriceSummary().total).toBe(0);
  });
});
