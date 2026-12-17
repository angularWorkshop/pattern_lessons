export type ProgressKind = 'lesson-opened' | 'exercise-completed';

// One progress event waiting to be sent. Plain data: it can wait in a queue,
// travel in a batch and be saved to localStorage.
export interface ProgressCommand {
  id: string;
  kind: ProgressKind;
  lessonId: string;
  exerciseId?: string;
  at: number;
}

// Sends a batch of commands in one request.
export type SendBatch = (commands: ProgressCommand[]) => Promise<void>;

export interface Clock {
  now(): number;
}

export interface BatchRequest {
  commands: ProgressCommand[];
  // Answers this request. Does nothing if it already ended.
  respond(): void;
  fail(error: unknown): void;
}

// A progress API whose requests wait until the test answers them.
export function createFakeProgressApi() {
  const requests: BatchRequest[] = [];

  const send: SendBatch = (commands) =>
    new Promise<void>((resolve, reject) => {
      requests.push({ commands: [...commands], respond: () => resolve(), fail: reject });
    });

  return {
    send,
    requests,
    request(index: number): BatchRequest {
      const found = requests[index];
      if (!found) throw new Error(`No request number ${index}`);
      return found;
    },
    // Ids of the commands in every request, in order.
    batches(): string[][] {
      return requests.map((r) => r.commands.map((c) => c.id));
    },
  };
}
