import type { ProgressCommand, SendBatch } from './progress-api';

export interface ProgressQueueOptions {
  delayMs: number;
  maxBatch: number;
  onError(error: unknown): void;
}

export interface ProgressQueue {
  enqueue(command: ProgressCommand): void;
  flush(): Promise<void>;
  size(): number;
  dispose(): ProgressCommand[];
}

// TODO: collect progress commands and send them in batches, one request at a time,
// without losing a command when a request fails.
export function createProgressQueue(send: SendBatch, options: ProgressQueueOptions): ProgressQueue {
  void send;
  void options;
  throw new Error('Not implemented: createProgressQueue');
}
