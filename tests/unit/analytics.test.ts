import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANALYTICS_BREAKER, createAnalytics } from '../../src/analytics';
import { HttpError } from '../../src/errors';
import type { AnalyticsEvent } from '../../src/transport';

const opened: AnalyticsEvent = { name: 'lesson_opened', courseId: 'patterns' };

describe('createAnalytics', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens after three failures and waits 30 s; client errors do not count', () => {
    expect(ANALYTICS_BREAKER).toMatchObject({ failureThreshold: 3, resetTimeoutMs: 30_000 });
    const isFailure = ANALYTICS_BREAKER.isFailure ?? (() => true);
    expect(isFailure(new HttpError(503))).toBe(true);
    expect(isFailure(new Error('Network error'))).toBe(true);
    expect(isFailure(new HttpError(400))).toBe(false);
  });

  it('sends the event and reports it as sent', async () => {
    const send = vi.fn(async () => {});
    const analytics = createAnalytics(send);

    await expect(analytics.track(opened)).resolves.toBe('sent');
    expect(send).toHaveBeenCalledWith(opened);
  });

  it('never rejects: reports failed sends, then skips events while the circuit is open', async () => {
    const send = vi.fn(async () => {
      throw new HttpError(503);
    });
    const analytics = createAnalytics(send);

    const results: string[] = [];
    for (let i = 0; i < 3; i += 1) results.push(await analytics.track(opened));
    const skipped = await analytics.track(opened);

    expect(results).toEqual(['failed', 'failed', 'failed']);
    expect(skipped).toBe('skipped');
    expect(send).toHaveBeenCalledTimes(3);
    expect(analytics.state).toBe('open');
  });

  it('tries again after 30 s and goes back to sending when the service is up', async () => {
    const send = vi
      .fn<(e: AnalyticsEvent) => Promise<void>>()
      .mockRejectedValueOnce(new HttpError(503))
      .mockRejectedValueOnce(new HttpError(503))
      .mockRejectedValueOnce(new HttpError(503))
      .mockResolvedValue(undefined);
    const analytics = createAnalytics(send);
    for (let i = 0; i < 3; i += 1) await analytics.track(opened);

    vi.advanceTimersByTime(30_000);

    await expect(analytics.track(opened)).resolves.toBe('sent');
    expect(analytics.state).toBe('closed');
    expect(send).toHaveBeenCalledTimes(4);
  });
});
