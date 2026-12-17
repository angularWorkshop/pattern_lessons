// Types of the third-party analytics SDK. We do not own it and cannot change it.
// Every method takes a callback last and calls it when the request is done.

export interface SdkError {
  code: string;
  message: string;
}

// error is null on success; result is missing for calls that return nothing.
export type SdkCallback<T> = (error: SdkError | null, result?: T) => void;

export type EventProps = Record<string, string | number>;

export interface TrackReceipt {
  eventId: string;
  queuedAt: number;
}

export interface AnalyticsSdk {
  track(event: string, props: EventProps, done: SdkCallback<TrackReceipt>): void;
  identify(userId: string, done: SdkCallback<void>): void;
  flush(done: SdkCallback<number>): void;
}
