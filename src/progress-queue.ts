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

export function createProgressQueue(send: SendBatch, options: ProgressQueueOptions): ProgressQueue {
  const queue: ProgressCommand[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | undefined;
  let disposed = false;

  function clearTimer() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }

  function schedule() {
    if (timer !== undefined || disposed || running) return;
    timer = setTimeout(() => {
      timer = undefined;
      void flush();
    }, options.delayMs);
  }

  async function drain() {
    while (queue.length > 0 && !disposed) {
      const batch = queue.splice(0, options.maxBatch);
      try {
        await send(batch);
      } catch (error) {
        queue.unshift(...batch);
        options.onError(error);
        return;
      }
    }
  }

  function flush(): Promise<void> {
    if (running) return running;
    clearTimer();
    if (queue.length === 0 || disposed) return Promise.resolve();
    running = drain().finally(() => {
      running = undefined;
      if (queue.length > 0) schedule();
    });
    return running;
  }

  return {
    enqueue(command) {
      if (disposed) return;
      queue.push(command);
      if (queue.length >= options.maxBatch && !running) void flush();
      else schedule();
    },
    flush,
    size: () => queue.length,
    dispose() {
      disposed = true;
      clearTimer();
      return queue.splice(0);
    },
  };
}
