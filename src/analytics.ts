import type { BreakerOptions, CircuitState } from './circuit-breaker';
import type { AnalyticsEvent, SendEvent } from './transport';

export type TrackResult = 'sent' | 'failed' | 'skipped';

export interface Analytics {
  track(event: AnalyticsEvent): Promise<TrackResult>;
  readonly state: CircuitState;
}

// TODO: three failures in a row open the circuit for 30 s.
// A 4xx answer means the event was bad, not that the service is down.
export const ANALYTICS_BREAKER: BreakerOptions = {
  failureThreshold: 0,
  resetTimeoutMs: 0,
};

// TODO: send events through a circuit breaker. Analytics must never break the page.
export function createAnalytics(send: SendEvent): Analytics {
  throw new Error('Not implemented: createAnalytics');
}
