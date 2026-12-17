import { describe, expect, it } from 'vitest';
import { checkReportAccess } from '../../src/access-policy';
import type { User } from '../../src/report';

const user = (plan: User['plan'], role: User['role'] = 'student'): User => ({ id: `${plan}-${role}`, plan, role });

describe('checkReportAccess', () => {
  it('a guest has to sign in', () => {
    expect(checkReportAccess(null, 'pdf')).toEqual({
      allowed: false,
      reason: 'unauthenticated',
      message: 'Sign in to download reports',
    });
  });

  it('a free plan gets no reports in any format', () => {
    const denied = { allowed: false, reason: 'plan', message: 'Reports are available on the Premium plan' };

    expect(checkReportAccess(user('free'), 'pdf')).toEqual(denied);
    expect(checkReportAccess(user('free'), 'csv')).toEqual(denied);
  });

  it('premium gets PDF but not CSV', () => {
    expect(checkReportAccess(user('premium'), 'pdf')).toEqual({ allowed: true });
    expect(checkReportAccess(user('premium'), 'csv')).toEqual({
      allowed: false,
      reason: 'format',
      message: 'CSV export is available on the Team plan',
    });
  });

  it('team gets both formats, an admin gets both on any plan', () => {
    expect(checkReportAccess(user('team'), 'pdf')).toEqual({ allowed: true });
    expect(checkReportAccess(user('team'), 'csv')).toEqual({ allowed: true });
    expect(checkReportAccess(user('free', 'admin'), 'pdf')).toEqual({ allowed: true });
    expect(checkReportAccess(user('free', 'admin'), 'csv')).toEqual({ allowed: true });
  });
});
