import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeProgressApi, type ProgressCommand } from '../../src/progress-api';
import { createProgressQueue } from '../../src/progress-queue';

function command(id: string): ProgressCommand {
  return { id, kind: 'lesson-opened', lessonId: 'lesson-1', at: 0 };
}

function setup(maxBatch = 3) {
  const api = createFakeProgressApi();
  const onError = vi.fn<(error: unknown) => void>();
  const queue = createProgressQueue(api.send, { delayMs: 1000, maxBatch, onError });
  return { api, onError, queue };
}

describe('createProgressQueue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends nothing before the delay and then one batch in the order of enqueue', async () => {
    const { api, queue } = setup(5);

    queue.enqueue(command('a'));
    queue.enqueue(command('b'));
    expect(queue.size()).toBe(2);
    await vi.advanceTimersByTimeAsync(999);
    expect(api.requests).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);

    expect(api.batches()).toEqual([['a', 'b']]);
    expect(queue.size()).toBe(0);
  });

  it('counts the delay from the first command, new commands do not restart it', async () => {
    const { api, queue } = setup(5);

    queue.enqueue(command('a'));
    await vi.advanceTimersByTimeAsync(600);
    queue.enqueue(command('b'));
    await vi.advanceTimersByTimeAsync(400);

    expect(api.batches()).toEqual([['a', 'b']]);
  });

  it('sends a full batch at once without waiting for the delay', async () => {
    const { api, queue } = setup(2);

    queue.enqueue(command('a'));
    queue.enqueue(command('b'));
    await vi.advanceTimersByTimeAsync(0);
    expect(api.batches()).toEqual([['a', 'b']]);

    api.request(0).respond();
    await vi.advanceTimersByTimeAsync(0);
    queue.enqueue(command('c'));
    await vi.advanceTimersByTimeAsync(999);
    expect(api.requests).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(api.batches()).toEqual([['a', 'b'], ['c']]);
  });

  it('flush sends batches of maxBatch one after another, never two requests at once', async () => {
    const { api, queue } = setup(2);
    for (const id of ['a', 'b', 'c', 'd', 'e']) queue.enqueue(command(id));
    await vi.advanceTimersByTimeAsync(0);
    api.request(0).respond();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.batches()).toEqual([['a', 'b'], ['c', 'd']]);

    const done = queue.flush();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.requests).toHaveLength(2);

    api.request(1).respond();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.batches()).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
    api.request(2).respond();
    await done;
    expect(queue.size()).toBe(0);
  });

  it('flush on an empty queue sends nothing', async () => {
    const { api, queue } = setup();

    await queue.flush();
    await vi.advanceTimersByTimeAsync(5000);

    expect(api.requests).toHaveLength(0);
  });

  it('flush sends at once and the next command waits a full delay of its own', async () => {
    const { api, queue } = setup();
    queue.enqueue(command('a'));
    await vi.advanceTimersByTimeAsync(600);

    const done = queue.flush();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.batches()).toEqual([['a']]);
    api.request(0).respond();
    await done;
    queue.enqueue(command('b'));
    await vi.advanceTimersByTimeAsync(999);
    expect(api.requests).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(api.batches()).toEqual([['a'], ['b']]);
  });

  it('puts a failed batch back at the head of the queue and reports the error', async () => {
    const { api, onError, queue } = setup();
    queue.enqueue(command('a'));
    queue.enqueue(command('b'));
    const done = queue.flush();
    await vi.advanceTimersByTimeAsync(0);
    queue.enqueue(command('c'));

    const error = new Error('503');
    api.request(0).fail(error);
    await done;

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(error);
    expect(queue.size()).toBe(3);
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.batches()).toEqual([['a', 'b'], ['a', 'b', 'c']]);
  });

  it('retries after the delay without new commands and stops after success', async () => {
    const { api, onError, queue } = setup();
    queue.enqueue(command('a'));
    await vi.advanceTimersByTimeAsync(1000);
    api.request(0).fail(new Error('offline'));
    await vi.advanceTimersByTimeAsync(999);
    expect(api.requests).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(api.batches()).toEqual([['a'], ['a']]);
    api.request(1).respond();
    await vi.advanceTimersByTimeAsync(5000);

    expect(api.requests).toHaveLength(2);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(queue.size()).toBe(0);
  });

  it('flush during a request returns without a second request and resolves when everything is sent', async () => {
    const { api, queue } = setup();
    queue.enqueue(command('a'));
    const first = queue.flush();
    await vi.advanceTimersByTimeAsync(0);
    queue.enqueue(command('b'));

    let finished = false;
    void queue.flush().then(() => {
      finished = true;
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(api.requests).toHaveLength(1);

    api.request(0).respond();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.batches()).toEqual([['a'], ['b']]);
    expect(finished).toBe(false);
    api.request(1).respond();
    await first;
    await vi.advanceTimersByTimeAsync(0);
    expect(finished).toBe(true);
  });

  it('dispose cancels the timer and returns the unsent commands', async () => {
    const { api, queue } = setup();
    queue.enqueue(command('a'));
    queue.enqueue(command('b'));

    const left = queue.dispose();
    expect(vi.getTimerCount()).toBe(0);
    queue.enqueue(command('c'));
    await vi.advanceTimersByTimeAsync(5000);

    expect(left.map((c) => c.id)).toEqual(['a', 'b']);
    expect(api.requests).toHaveLength(0);
    expect(queue.size()).toBe(0);
  });

  it('keeps two queues apart', async () => {
    const first = setup();
    const second = setup();

    first.queue.enqueue(command('a'));
    await vi.advanceTimersByTimeAsync(1000);

    expect(first.api.batches()).toEqual([['a']]);
    expect(second.api.requests).toHaveLength(0);
    expect(second.queue.size()).toBe(0);
  });
});
