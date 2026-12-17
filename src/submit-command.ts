import { isTemporary, type ExerciseResult, type Receipt, type SendResult } from './http';
import { retry, type RetryPolicy } from './retry';

export interface SubmitCommand {
  readonly key: string;
  execute(): Promise<Receipt>;
}

export interface SubmitDeps {
  send: SendResult;
  newKey: () => string;
}

export const SUBMIT_POLICY: RetryPolicy = {
  attempts: 3,
  baseDelayMs: 500,
  maxDelayMs: 2000,
  shouldRetry: isTemporary,
};

export function createSubmitCommand(result: ExerciseResult, deps: SubmitDeps): SubmitCommand {
  const key = deps.newKey();
  const body: ExerciseResult = { ...result };

  return {
    key,
    execute: () => retry(() => deps.send({ headers: { 'Idempotency-Key': key }, body: { ...body } }), SUBMIT_POLICY),
  };
}
