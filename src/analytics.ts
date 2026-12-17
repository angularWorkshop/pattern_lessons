import { CircuitBreaker, type BreakerOptions, type CircuitState } from './circuit-breaker';
import { CircuitOpenError, HttpError } from './errors';
import type { AnalyticsEvent, SendEvent } from './transport';

export type TrackResult = 'sent' | 'failed' | 'skipped';

export interface Analytics {
  track(event: AnalyticsEvent): Promise<TrackResult>;
  readonly state: CircuitState;
}

export const ANALYTICS_BREAKER: BreakerOptions = {
  failureThreshold: 3,
  resetTimeoutMs: 30_000,
  isFailure: (error) => !(error instanceof HttpError && error.status < 500),
};

export function createAnalytics(send: SendEvent): Analytics {
  const breaker = new CircuitBreaker(ANALYTICS_BREAKER);

  return {
    async track(event) {
      try {
        await breaker.call(() => send(event));
        return 'sent';
      } catch (error) {
        return error instanceof CircuitOpenError ? 'skipped' : 'failed';
      }
    },
    get state() {
      return breaker.state;
    },
  };
}
