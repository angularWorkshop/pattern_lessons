import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CanceledError, HttpError, TimeoutError } from '../../src/errors';
import { createFakeFetch } from '../../src/fake-fetch';
import { createHttpClient } from '../../src/http-client';

const config = { baseUrl: 'https://api.edutec.test', timeoutMs: 5000 };

describe('createHttpClient', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('requests baseUrl + path with a signal and returns the JSON body', async () => {
    const server = createFakeFetch();
    const client = createHttpClient(server.fetch, config);

    const done = client.get<{ id: string }>('/courses/patterns');
    server.call(0).respond(200, { id: 'patterns' });

    await expect(done).resolves.toEqual({ id: 'patterns' });
    expect(server.call(0).url).toBe('https://api.edutec.test/courses/patterns');
    expect(server.call(0).signal).toBeInstanceOf(AbortSignal);
  });

  it('turns an error status into HttpError', async () => {
    const server = createFakeFetch();
    const client = createHttpClient(server.fetch, config);

    const done = client.get('/courses/missing');
    server.call(0).respond(404);

    await expect(done).rejects.toBeInstanceOf(HttpError);
    await expect(done).rejects.toMatchObject({ status: 404 });
  });

  it('aborts a slow request after the timeout from the config', async () => {
    const server = createFakeFetch();
    const client = createHttpClient(server.fetch, config);

    const caught = client.get('/courses/patterns').catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(5000);

    expect(await caught).toBeInstanceOf(TimeoutError);
    expect(server.call(0).signal.aborted).toBe(true);
  });

  it('lets one request set its own timeout', async () => {
    const server = createFakeFetch();
    const client = createHttpClient(server.fetch, config);

    const caught = client.get('/search?q=state', { timeoutMs: 800 }).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(800);

    const error = await caught;
    expect(error).toBeInstanceOf(TimeoutError);
    expect((error as Error).message).toBe('Request timed out after 800 ms');
  });

  it('cancels a request with the caller signal and keeps the other request going', async () => {
    const server = createFakeFetch();
    const client = createHttpClient(server.fetch, config);
    const leave = new AbortController();

    const canceled = client.get('/courses/old', { signal: leave.signal }).catch((error: unknown) => error);
    const other = client.get<{ id: string }>('/courses/new');
    leave.abort();
    server.call(1).respond(200, { id: 'new' });

    expect(await canceled).toBeInstanceOf(CanceledError);
    expect(server.call(0).signal.aborted).toBe(true);
    expect(server.call(1).signal.aborted).toBe(false);
    await expect(other).resolves.toEqual({ id: 'new' });
  });
});
