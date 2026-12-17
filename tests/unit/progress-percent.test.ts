import { describe, expect, it } from 'vitest';
import { renderBar } from '../../src/progress-bar';
import { ProgressPercent } from '../../src/progress-percent';
import { overallProgress, progressLabel } from '../../src/progress-summary';

describe('ProgressPercent', () => {
  it('of keeps values from 0 to 100 and rounds to the nearest whole percent', () => {
    expect(ProgressPercent.of(0).value).toBe(0);
    expect(ProgressPercent.of(100).value).toBe(100);
    expect(ProgressPercent.of(42).value).toBe(42);
    expect(ProgressPercent.of(42.4).value).toBe(42);
    expect(ProgressPercent.of(42.5).value).toBe(43);
    expect(ProgressPercent.of(99.6).value).toBe(100);
  });

  it('of refuses values outside 0..100 and values that are not numbers', () => {
    expect(() => ProgressPercent.of(-1)).toThrow('Progress percent must be a number from 0 to 100, got -1');
    expect(() => ProgressPercent.of(100.5)).toThrow('Progress percent must be a number from 0 to 100, got 100.5');
    expect(() => ProgressPercent.of(Number.NaN)).toThrow('got NaN');
    expect(() => ProgressPercent.of(Number.POSITIVE_INFINITY)).toThrow('got Infinity');
    expect(() => ProgressPercent.of(-1)).toThrow(RangeError);
  });

  it('fromCounts rounds down, so 100% means every exercise is done', () => {
    expect(ProgressPercent.fromCounts(199, 200).value).toBe(99);
    expect(ProgressPercent.fromCounts(1, 3).value).toBe(33);
    expect(ProgressPercent.fromCounts(2, 3).value).toBe(66);
    expect(ProgressPercent.fromCounts(3, 3).value).toBe(100);
    expect(ProgressPercent.fromCounts(0, 0).value).toBe(0);
  });

  it('fromCounts refuses impossible counts', () => {
    expect(() => ProgressPercent.fromCounts(5, 3)).toThrow('Done exercises cannot exceed total: 5 of 3');
    expect(() => ProgressPercent.fromCounts(-1, 3)).toThrow('Exercise counts cannot be negative');
    expect(() => ProgressPercent.fromCounts(0, -2)).toThrow('Exercise counts cannot be negative');
  });

  it('two percents with the same value are equal, even as different objects', () => {
    const a = ProgressPercent.of(50);
    const b = ProgressPercent.fromCounts(1, 2);
    expect(a).not.toBe(b);
    expect(a.equals(b)).toBe(true);
    expect(a.equals(ProgressPercent.of(51))).toBe(false);
  });

  it('a percent cannot be changed after creation', () => {
    const percent = ProgressPercent.of(40);
    expect(Object.isFrozen(percent)).toBe(true);
    expect(() => {
      (percent as unknown as { value: number }).value = 90;
    }).toThrow(TypeError);
    expect(percent.value).toBe(40);
  });

  it('knows when it is complete and prints itself with a percent sign', () => {
    expect(ProgressPercent.of(100).isComplete()).toBe(true);
    expect(ProgressPercent.of(99).isComplete()).toBe(false);
    expect(String(ProgressPercent.of(42))).toBe('42%');
    expect(`${ProgressPercent.fromCounts(1, 4)}`).toBe('25%');
  });

  it('the ready progress bar works with it', () => {
    expect(renderBar(ProgressPercent.of(40))).toBe('[####------] 40%');
    expect(renderBar(ProgressPercent.fromCounts(0, 0), 4)).toBe('[----] 0%');
  });
});

describe('progress summary', () => {
  it('overallProgress counts exercises across sections instead of averaging percents', () => {
    expect(overallProgress([{ done: 1, total: 1 }, { done: 0, total: 9 }]).value).toBe(10);
    expect(overallProgress([{ done: 2, total: 4 }, { done: 4, total: 4 }]).value).toBe(75);
    expect(overallProgress([]).value).toBe(0);
    expect(() => overallProgress([{ done: 3, total: 2 }])).toThrow('Done exercises cannot exceed total: 3 of 2');
  });

  it('progressLabel says Not started, the percent, or Completed', () => {
    expect(progressLabel(ProgressPercent.of(0))).toBe('Not started');
    expect(progressLabel(ProgressPercent.of(0.4))).toBe('Not started');
    expect(progressLabel(ProgressPercent.fromCounts(7, 10))).toBe('70%');
    expect(progressLabel(ProgressPercent.of(100))).toBe('Completed');
  });
});
