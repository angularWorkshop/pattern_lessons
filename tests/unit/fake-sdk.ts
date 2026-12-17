import type { AnalyticsSdk, EventProps, SdkCallback, SdkError, TrackReceipt } from '../../src/analytics-sdk';

// Behaves like the real SDK: keeps its queue in the instance and answers after 50 ms.
export class FakeAnalyticsSdk implements AnalyticsSdk {
  private queue: string[] = [];
  private user: string | null = null;
  failWith: SdkError | null = null;
  readonly calls: string[] = [];

  track(event: string, props: EventProps, done: SdkCallback<TrackReceipt>): void {
    this.calls.push(`track ${event} ${JSON.stringify(props)}`);
    setTimeout(() => {
      if (this.failWith) return done(this.failWith);
      this.queue.push(event);
      done(null, { eventId: `${this.user ?? 'anon'}-${this.queue.length}`, queuedAt: Date.now() });
    }, 50);
  }

  identify(userId: string, done: SdkCallback<void>): void {
    this.calls.push(`identify ${userId}`);
    setTimeout(() => {
      if (this.failWith) return done(this.failWith);
      this.user = userId;
      done(null);
    }, 50);
  }

  flush(done: SdkCallback<number>): void {
    this.calls.push('flush');
    setTimeout(() => {
      const sent = this.queue.length;
      this.queue = [];
      done(null, sent);
    }, 50);
  }
}
