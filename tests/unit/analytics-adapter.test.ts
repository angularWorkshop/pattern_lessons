import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsError, type Analytics } from '../../src/analytics';
import { createAnalytics } from '../../src/analytics-adapter';
import { reportLessonCompleted } from '../../src/lesson-events';
import { FakeAnalyticsSdk } from './fake-sdk';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-10T12:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

async function settle<T>(promise: Promise<T>): Promise<T> {
  await vi.advanceTimersByTimeAsync(50);
  return promise;
}

describe('createAnalytics', () => {
  it('track resolves with the receipt from the SDK', async () => {
    const sdk = new FakeAnalyticsSdk();
    const analytics = createAnalytics(sdk);

    const receipt = await settle(analytics.track('lesson_opened', { lessonId: 'l-1', minute: 3 }));

    expect(receipt).toEqual({ eventId: 'anon-1', queuedAt: Date.parse('2027-01-10T12:00:00.050Z') });
    expect(sdk.calls).toEqual(['track lesson_opened {"lessonId":"l-1","minute":3}']);
  });

  it('track rejects with an AnalyticsError when the SDK reports an error', async () => {
    const sdk = new FakeAnalyticsSdk();
    sdk.failWith = { code: 'OFFLINE', message: 'No connection' };

    const result = createAnalytics(sdk).track('lesson_opened', {}).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(50);

    const error = await result;
    expect(error).toBeInstanceOf(AnalyticsError);
    expect(error).toMatchObject({ code: 'OFFLINE', message: 'OFFLINE: No connection' });
  });

  it('identify resolves with nothing and the SDK keeps the user', async () => {
    const sdk = new FakeAnalyticsSdk();
    const analytics = createAnalytics(sdk);

    await expect(settle(analytics.identify('u-7'))).resolves.toBeUndefined();
    const receipt = await settle(analytics.track('quiz_passed', {}));

    expect(receipt.eventId).toBe('u-7-1');
  });

  it('flush resolves with the number of sent events', async () => {
    const analytics = createAnalytics(new FakeAnalyticsSdk());

    await settle(analytics.track('a', {}));
    await settle(analytics.track('b', {}));

    expect(await settle(analytics.flush())).toBe(2);
    expect(await settle(analytics.flush())).toBe(0);
  });

  it('two adapters over two SDKs do not share their queues', async () => {
    const first = createAnalytics(new FakeAnalyticsSdk());
    const second = createAnalytics(new FakeAnalyticsSdk());

    await settle(first.track('a', {}));

    expect(await settle(second.flush())).toBe(0);
    expect(await settle(first.flush())).toBe(1);
  });
});

describe('platform code works with the adapter', () => {
  it('reportLessonCompleted sends the event through the adapter', async () => {
    const sdk = new FakeAnalyticsSdk();
    const analytics: Analytics = createAnalytics(sdk);

    const result = reportLessonCompleted(analytics, 'u-7', 'l-3');
    await vi.advanceTimersByTimeAsync(100);

    expect(await result).toBe('sent');
    expect(sdk.calls).toEqual(['identify u-7', 'track lesson_completed {"lessonId":"l-3"}']);
  });

  it('reportLessonCompleted reports a failure instead of hanging', async () => {
    const sdk = new FakeAnalyticsSdk();
    sdk.failWith = { code: 'OFFLINE', message: 'No connection' };

    const result = reportLessonCompleted(createAnalytics(sdk), 'u-7', 'l-3');
    await vi.advanceTimersByTimeAsync(50);

    expect(await result).toBe('failed');
    expect(sdk.calls).toEqual(['identify u-7']);
  });
});
