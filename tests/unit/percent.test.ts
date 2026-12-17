import { describe, expect, it } from 'vitest';
import { toPercent } from '../../src/percent';

describe('toPercent', () => {
  it('rounds down to a whole percent', () => {
    expect(toPercent({ done: 2, total: 3 })).toBe(66);
    expect(toPercent({ done: 1, total: 3 })).toBe(33);
    expect(toPercent({ done: 1, total: 8 })).toBe(12);
  });

  it('shows 100 only when everything is done', () => {
    expect(toPercent({ done: 199, total: 200 })).toBe(99);
    expect(toPercent({ done: 7, total: 7 })).toBe(100);
  });

  it('gives 0 for nothing done and for an empty part', () => {
    expect(toPercent({ done: 0, total: 5 })).toBe(0);
    expect(toPercent({ done: 0, total: 0 })).toBe(0);
  });
});
