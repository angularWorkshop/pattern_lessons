import { daysUntilRenewal } from '../../src/renewal-date';

describe('daysUntilRenewal', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts whole days from the given day, whatever the time of day', () => {
    expect(daysUntilRenewal('2027-01-02', new Date('2026-12-30T00:10:00Z'))).toBe(3);
    expect(daysUntilRenewal('2027-01-02', new Date('2026-12-30T23:50:00Z'))).toBe(3);
    expect(daysUntilRenewal('2026-12-30', new Date('2026-12-30T12:00:00Z'))).toBe(0);
    expect(daysUntilRenewal('2027-03-01', new Date('2027-02-27T08:00:00Z'))).toBe(2);
  });

  it('returns a negative number for a renewal day that has passed', () => {
    expect(daysUntilRenewal('2027-01-01', new Date('2027-01-02T08:00:00Z'))).toBe(-1);
  });

  it('does not read the system clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2030-06-15T12:00:00Z'));
    expect(daysUntilRenewal('2027-01-10', new Date('2027-01-07T12:00:00Z'))).toBe(3);
  });

  it('throws for a date that is not YYYY-MM-DD or does not exist', () => {
    expect(() => daysUntilRenewal('02.01.2027', new Date('2027-01-01T00:00:00Z'))).toThrow(
      'Invalid renewal date: 02.01.2027',
    );
    expect(() => daysUntilRenewal('2027-02-30', new Date('2027-01-01T00:00:00Z'))).toThrow(
      'Invalid renewal date: 2027-02-30',
    );
  });
});
