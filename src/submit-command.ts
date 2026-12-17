import type { ExerciseResult, Receipt, SendResult } from './http';
import type { RetryPolicy } from './retry';

export interface SubmitCommand {
  readonly key: string;
  execute(): Promise<Receipt>;
}

export interface SubmitDeps {
  send: SendResult;
  newKey: () => string;
}

// TODO: three tries, pauses from 500 ms up to 2 s, retry only temporary errors.
export const SUBMIT_POLICY: RetryPolicy = {
  attempts: 0,
  baseDelayMs: 0,
  maxDelayMs: 0,
  shouldRetry: () => false,
};

// TODO: one submission of a result. Retries must not save the result twice.
export function createSubmitCommand(result: ExerciseResult, deps: SubmitDeps): SubmitCommand {
  void result;
  void deps;
  throw new Error('Not implemented: createSubmitCommand');
}
