export interface AnalyticsEvent {
  name: string;
  courseId: string;
}

// Sends one event to the analytics service. Rejects with HttpError or a network error.
export type SendEvent = (event: AnalyticsEvent) => Promise<void>;
