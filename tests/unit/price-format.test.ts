import { formatPrice } from '../../src/price-format';

describe('formatPrice', () => {
  it('formats whole rubles with spaces between thousands', () => {
    expect(formatPrice(99000)).toBe('990 ₽');
    expect(formatPrice(1299000)).toBe('12 990 ₽');
    expect(formatPrice(123456700)).toBe('1 234 567 ₽');
  });

  it('shows kopecks after a comma when there are any', () => {
    expect(formatPrice(1299050)).toBe('12 990,50 ₽');
    expect(formatPrice(5)).toBe('0,05 ₽');
  });

  it('shows a zero price as Free', () => {
    expect(formatPrice(0)).toBe('Free');
    expect(formatPrice(0, { hideKopecks: true })).toBe('Free');
  });

  it('rounds to whole rubles with hideKopecks', () => {
    expect(formatPrice(1299050, { hideKopecks: true })).toBe('12 991 ₽');
    expect(formatPrice(1299049, { hideKopecks: true })).toBe('12 990 ₽');
  });

  it('does not carry options from one call into the next', () => {
    expect(formatPrice(1299050, { hideKopecks: true })).toBe('12 991 ₽');
    expect(formatPrice(1299050)).toBe('12 990,50 ₽');
    expect(formatPrice(1299050, {})).toBe('12 990,50 ₽');
  });

  it('rejects negative and fractional amounts', () => {
    expect(() => formatPrice(-100)).toThrow('Price cannot be negative: -100');
    expect(() => formatPrice(10.5)).toThrow('Price must be a whole number of kopecks: 10.5');
  });
});
