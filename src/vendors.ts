// Clients of two third-party services. We do not own them and cannot change them.

export type AnalyticsProps = Record<string, string | number | boolean>;

export interface AnalyticsClient {
  // Event names are snake_case; every event must carry platform: 'web'.
  track(name: string, props: AnalyticsProps): void;
}

export interface ErrorContext {
  level: 'error' | 'warning';
  tags: Record<string, string>;
}

export interface ErrorTracker {
  captureException(error: unknown, context: ErrorContext): void;
  addBreadcrumb(message: string, category: string): void;
}
