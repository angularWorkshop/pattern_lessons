import type { Analytics } from './analytics';
import type { AnalyticsSdk } from './analytics-sdk';
import { promisify } from './promisify';

// TODO: give the platform an Analytics object that works through the callback SDK.
export function createAnalytics(sdk: AnalyticsSdk): Analytics {
  throw new Error('Not implemented: createAnalytics');
}
