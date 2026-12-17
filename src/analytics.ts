import type { EventProps, TrackReceipt } from './analytics-sdk';

// The analytics interface the platform code uses.
export interface Analytics {
  track(event: string, props: EventProps): Promise<TrackReceipt>;
  identify(userId: string): Promise<void>;
  flush(): Promise<number>;
}

export class AnalyticsError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(`${code}: ${message}`);
    this.name = 'AnalyticsError';
  }
}
