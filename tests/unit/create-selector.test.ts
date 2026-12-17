import { describe, expect, it, vi } from 'vitest';
import { createSelector } from '../../src/create-selector';

interface State {
  items: number[];
  label: string;
}

describe('createSelector', () => {
  it('passes the results of the inputs to combine in order', () => {
    const select = createSelector([(s: State) => s.items, (s: State) => s.label], (items, label) => `${label}: ${items.length}`);

    expect(select({ items: [1, 2], label: 'Count' })).toBe('Count: 2');
  });

  it('returns the remembered result while every input gives the same reference', () => {
    const combine = vi.fn((items: number[]) => items.filter((n) => n > 1));
    const select = createSelector([(s: State) => s.items], combine);
    const items = [1, 2, 3];

    const first = select({ items, label: 'a' });
    const second = select({ items, label: 'b' });

    expect(second).toBe(first);
    expect(combine).toHaveBeenCalledTimes(1);
  });

  it('computes again when an input changes, even to an equal copy', () => {
    const combine = vi.fn((items: number[]) => items.length);
    const select = createSelector([(s: State) => s.items], combine);

    select({ items: [1], label: '' });
    select({ items: [1], label: '' });

    expect(combine).toHaveBeenCalledTimes(2);
  });

  it('keeps the memory of two selectors apart', () => {
    const double = createSelector([(s: State) => s.items], (items) => items.map((n) => n * 2));
    const triple = createSelector([(s: State) => s.items], (items) => items.map((n) => n * 3));
    const state = { items: [1, 2], label: '' };

    expect(double(state)).toEqual([2, 4]);
    expect(triple(state)).toEqual([3, 6]);
  });
});
