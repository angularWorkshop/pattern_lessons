import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../../src/debounce';

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls the function once after the pause with the last arguments', () => {
    const fn = vi.fn();
    const typed = debounce(fn, 300);

    typed('p');
    typed('pa');
    typed('pat');
    vi.advanceTimersByTime(300);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('pat');
  });

  it('does not call the function a millisecond before the pause is over', () => {
    const fn = vi.fn();
    const typed = debounce(fn, 300);

    typed('pat');
    vi.advanceTimersByTime(299);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('starts the pause again on every call', () => {
    const fn = vi.fn();
    const typed = debounce(fn, 300);

    typed('p');
    vi.advanceTimersByTime(200);
    typed('pa');
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('pa');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('drops the waiting call on cancel', () => {
    const fn = vi.fn();
    const typed = debounce(fn, 300);

    typed('pat');
    typed.cancel();
    vi.advanceTimersByTime(1000);

    expect(fn).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps two debounced functions apart', () => {
    const first = vi.fn();
    const second = vi.fn();
    const a = debounce(first, 300);
    const b = debounce(second, 300);

    a('one');
    b('two');
    vi.advanceTimersByTime(300);

    expect(first).toHaveBeenCalledWith('one');
    expect(second).toHaveBeenCalledWith('two');
  });
});
