import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createResultsServer } from '../../src/fake-results-server';
import { HttpError, isTemporary, type ExerciseResult } from '../../src/http';
import { SUBMIT_POLICY, createSubmitCommand } from '../../src/submit-command';

function keys() {
  let n = 0;
  return vi.fn(() => {
    n += 1;
    return `key-${n}`;
  });
}

describe('createSubmitCommand', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses three tries with pauses from 500 ms up to 2 s and retries temporary errors', () => {
    expect(SUBMIT_POLICY).toMatchObject({ attempts: 3, baseDelayMs: 500, maxDelayMs: 2000 });
    expect(SUBMIT_POLICY.shouldRetry).toBe(isTemporary);
  });

  it('takes one key when the command is created and sends it in the Idempotency-Key header', async () => {
    const server = createResultsServer();
    const send = vi.fn(server.send);
    const newKey = keys();

    const command = createSubmitCommand({ exerciseId: 'ex-1', score: 80 }, { send, newKey });

    expect(newKey).toHaveBeenCalledTimes(1);
    expect(command.key).toBe('key-1');
    expect(send).not.toHaveBeenCalled();

    await expect(command.execute()).resolves.toEqual({ resultId: 'result-1', exerciseId: 'ex-1', score: 80 });
    expect(send).toHaveBeenCalledWith({
      headers: { 'Idempotency-Key': 'key-1' },
      body: { exerciseId: 'ex-1', score: 80 },
    });
  });

  it('saves the result once when the first answer is lost on the way back', async () => {
    const server = createResultsServer();
    server.loseNextResponses(1);
    const send = vi.fn(server.send);

    const done = createSubmitCommand({ exerciseId: 'ex-1', score: 80 }, { send, newKey: keys() }).execute();
    await vi.advanceTimersByTimeAsync(500);

    await expect(done).resolves.toEqual({ resultId: 'result-1', exerciseId: 'ex-1', score: 80 });
    expect(send).toHaveBeenCalledTimes(2);
    expect(server.saved).toHaveLength(1);
  });

  it('sends every retry with the same key and does not ask for a new one', async () => {
    const server = createResultsServer();
    server.failNext(503);
    server.loseNextResponses(1);
    const send = vi.fn(server.send);
    const newKey = keys();

    const done = createSubmitCommand({ exerciseId: 'ex-2', score: 60 }, { send, newKey }).execute();
    await vi.advanceTimersByTimeAsync(500 + 1000);
    await done;

    expect(send).toHaveBeenCalledTimes(3);
    for (const n of [1, 2, 3]) {
      expect(send).toHaveBeenNthCalledWith(n, expect.objectContaining({ headers: { 'Idempotency-Key': 'key-1' } }));
    }
    expect(newKey).toHaveBeenCalledTimes(1);
    expect(server.saved).toHaveLength(1);
  });

  it('does not save a second result when the same command runs again', async () => {
    const server = createResultsServer();
    const command = createSubmitCommand({ exerciseId: 'ex-1', score: 80 }, { send: server.send, newKey: keys() });

    const first = await command.execute();
    const second = await command.execute();

    expect(second).toEqual(first);
    expect(server.saved).toHaveLength(1);
  });

  it('gives a new command a new key, so a new submission is saved', async () => {
    const server = createResultsServer();
    const deps = { send: server.send, newKey: keys() };
    const result: ExerciseResult = { exerciseId: 'ex-1', score: 80 };

    const first = createSubmitCommand(result, deps);
    const second = createSubmitCommand(result, deps);
    await first.execute();
    await second.execute();

    expect(second.key).not.toBe(first.key);
    expect(server.saved.map((r) => r.resultId)).toEqual(['result-1', 'result-2']);
  });

  it('keeps the body it was created with when the caller changes the object later', async () => {
    const server = createResultsServer();
    server.loseNextResponses(1);
    const result: ExerciseResult = { exerciseId: 'ex-1', score: 80 };
    const command = createSubmitCommand(result, { send: server.send, newKey: keys() });

    const done = command.execute();
    result.score = 100;
    await vi.advanceTimersByTimeAsync(500);

    await expect(done).resolves.toMatchObject({ score: 80 });
    expect(server.saved).toEqual([{ resultId: 'result-1', exerciseId: 'ex-1', score: 80 }]);
  });

  it('does not retry a refused request and passes the error on', async () => {
    const server = createResultsServer();
    server.failNext(400);
    const send = vi.fn(server.send);

    const done = createSubmitCommand({ exerciseId: 'ex-1', score: 80 }, { send, newKey: keys() }).execute();

    await expect(done).rejects.toBeInstanceOf(HttpError);
    expect(send).toHaveBeenCalledTimes(1);
    expect(server.saved).toHaveLength(0);
  });

  it('gives up after three tries with the last error', async () => {
    const server = createResultsServer();
    server.failNext(503, 503, 503, 503);
    const send = vi.fn(server.send);

    const done = createSubmitCommand({ exerciseId: 'ex-1', score: 80 }, { send, newKey: keys() }).execute();
    const caught = done.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(500 + 1000);

    const error = await caught;
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(503);
    expect(send).toHaveBeenCalledTimes(3);
  });
});
