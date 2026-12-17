export type AsyncFn<A extends unknown[], R> = (...args: A) => Promise<R>;

export interface Logger {
  info(message: string): void;
  error(message: string): void;
}

export interface Clock {
  now(): number; // milliseconds
}

// Receives one measurement per call: how long it took and whether it succeeded.
export type TimingReport = (name: string, ms: number, ok: boolean) => void;
