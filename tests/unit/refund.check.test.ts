import { calculateRefund, type Plan, type RefundCalculator } from '../../src/refund.js';
import { failingCases } from '../student-case.js';
import { cases } from '../student/refund.cases.js';
import {
  lifetimeAllowsThreeLessons,
  monthlyLastDayLost,
  negativeDaysAccepted,
  promoRefunded,
  yearlyWithoutFee,
} from './mutants/refund.js';

describe('your checks in tests/student/refund.cases.ts', () => {
  it('there are at least 6 of them, each with its own name', () => {
    expect(cases.length).toBeGreaterThanOrEqual(6);
    const names = cases.map((check) => check.name.trim());
    expect(names.every((name) => name.length > 0)).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it('all of them pass on the real calculateRefund', async () => {
    expect(await failingCases(cases, calculateRefund)).toEqual([]);
  });

  it('they try every plan: monthly, yearly and lifetime', async () => {
    const plans = new Set<Plan>();
    const recording: RefundCalculator = (request) => {
      plans.add(request.plan);
      return calculateRefund(request);
    };
    await failingCases(cases, recording);
    expect([...plans].sort()).toEqual(['lifetime', 'monthly', 'yearly']);
  });

  it('catch the version that refunds nothing on day 7 of a monthly plan', async () => {
    expect(await failingCases(cases, monthlyLastDayLost)).not.toEqual([]);
  });

  it('catch the version that refunds promo purchases', async () => {
    expect(await failingCases(cases, promoRefunded)).not.toEqual([]);
  });

  it('catch the version that forgets the yearly fee', async () => {
    expect(await failingCases(cases, yearlyWithoutFee)).not.toEqual([]);
  });

  it('catch the version that refunds a lifetime plan after 3 lessons', async () => {
    expect(await failingCases(cases, lifetimeAllowsThreeLessons)).not.toEqual([]);
  });

  it('catch the version that accepts a negative number of days', async () => {
    expect(await failingCases(cases, negativeDaysAccepted)).not.toEqual([]);
  });
});
