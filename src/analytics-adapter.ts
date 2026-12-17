import type { Analytics } from './analytics';
import type { AnalyticsSdk } from './analytics-sdk';
import { promisify } from './promisify';

export function createAnalytics(sdk: AnalyticsSdk): Analytics {
  return {
    track: promisify(sdk.track.bind(sdk)),
    identify: promisify(sdk.identify.bind(sdk)),
    flush: promisify(sdk.flush.bind(sdk)),
  };
}
