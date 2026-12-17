import { describe, expect, it } from 'vitest';
import { formatDuration, formatPrice } from '../../src/format';

describe('formatPrice', () => {
  it('shows cents with two digits and the currency sign', () => {
    expect(formatPrice(1999, 'USD')).toBe('$19.99');
    expect(formatPrice(4900, 'EUR')).toBe('€49.00');
  });

  it('shows Free for a free course', () => {
    expect(formatPrice(null, 'USD')).toBe('Free');
    expect(formatPrice(0, 'EUR')).toBe('Free');
  });
});

describe('formatDuration', () => {
  it('shows minutes, whole hours and hours with minutes', () => {
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(60)).toBe('1 h');
    expect(formatDuration(125)).toBe('2 h 5 min');
    expect(formatDuration(0)).toBe('0 min');
  });
});
