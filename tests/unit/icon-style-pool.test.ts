import { describe, expect, it } from 'vitest';
import { createIconStylePool } from '../../src/icon-style-pool';
import type { IconStyleSpec } from '../../src/icons';

const check: IconStyleSpec = { glyph: 'check', color: '#5fd39b', size: 16 };

describe('createIconStylePool', () => {
  it('returns the same object for the same description', () => {
    const pool = createIconStylePool();

    const first = pool.get(check);
    const second = pool.get({ glyph: 'check', color: '#5fd39b', size: 16 });

    expect(second).toBe(first);
    expect(first).toEqual({ glyph: 'check', color: '#5fd39b', size: 16, strokeWidth: 2 });
    expect(pool.size()).toBe(1);
  });

  it('creates a separate style for every difference', () => {
    const pool = createIconStylePool();

    const styles = [
      pool.get(check),
      pool.get({ ...check, glyph: 'lock' }),
      pool.get({ ...check, color: '#4c8dff' }),
      pool.get({ ...check, size: 24 }),
      pool.get({ ...check, strokeWidth: 3 }),
    ];

    expect(new Set(styles).size).toBe(5);
    expect(pool.size()).toBe(5);
  });

  it('does not depend on the order of fields in the description', () => {
    const pool = createIconStylePool();

    const a = pool.get({ glyph: 'play', color: '#4c8dff', size: 16, strokeWidth: 2.5 });
    const b = pool.get({ strokeWidth: 2.5, size: 16, color: '#4c8dff', glyph: 'play' });

    expect(b).toBe(a);
  });

  it('treats a color in another case or with spaces as the same color', () => {
    const pool = createIconStylePool();

    const style = pool.get({ ...check, color: ' #5FD39B ' });

    expect(style).toBe(pool.get(check));
    expect(style.color).toBe('#5fd39b');
    expect(pool.size()).toBe(1);
  });

  it('treats a missing stroke width as 2', () => {
    const pool = createIconStylePool();

    expect(pool.get({ ...check, strokeWidth: 2 })).toBe(pool.get(check));
    expect(pool.get(check).strokeWidth).toBe(2);
  });

  it('a shared style cannot be changed, and changing the description later does not touch it', () => {
    const pool = createIconStylePool();
    const spec: IconStyleSpec = { ...check };
    const style = pool.get(spec);

    expect(Object.isFrozen(style)).toBe(true);
    expect(() => {
      (style as { color: string }).color = '#f0875a';
    }).toThrow(TypeError);

    spec.color = '#f0875a';
    expect(pool.get(check).color).toBe('#5fd39b');
  });

  it('rejects a size that is not positive and stores nothing', () => {
    const pool = createIconStylePool();

    expect(() => pool.get({ ...check, size: 0 })).toThrow('Icon size must be positive');
    expect(() => pool.get({ ...check, size: -4 })).toThrow('Icon size must be positive');
    expect(pool.size()).toBe(0);
  });

  it('two pools do not share styles', () => {
    const first = createIconStylePool();
    const second = createIconStylePool();

    const style = first.get(check);

    expect(second.size()).toBe(0);
    expect(second.get(check)).not.toBe(style);
    expect(second.get(check)).toEqual(style);
  });
});
