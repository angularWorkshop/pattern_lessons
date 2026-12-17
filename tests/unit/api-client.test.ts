import { createApiClient } from '../../src/api-client.js';
import type { ApiResponse, ErrorHandler } from '../../src/http.js';

const reply = (status: number, body: unknown = null, headers: Record<string, string> = {}): ApiResponse => ({
  status,
  headers,
  body,
});

// A fake server that answers with the given responses one by one.
const server = (...responses: ApiResponse[]) => vi.fn(async () => responses.shift() ?? reply(500));

describe('createApiClient', () => {
  it('a 2xx answer comes back as data and the handlers are not asked', async () => {
    const handler = vi.fn<ErrorHandler>();
    const client = createApiClient(server(reply(200, { id: 'patterns' })), [handler]);

    await expect(client.get('/courses/patterns')).resolves.toEqual({ ok: true, data: { id: 'patterns' } });
    expect(handler).not.toHaveBeenCalled();
  });

  it('an error nobody handles gives the fallback result with the status', async () => {
    const client = createApiClient(server(reply(418)), []);

    await expect(client.get('/courses')).resolves.toEqual({ ok: false, error: 'Request failed with status 418' });
  });

  it('a network failure gives Network error', async () => {
    const send = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    const client = createApiClient(send, []);

    await expect(client.get('/courses')).resolves.toEqual({ ok: false, error: 'Network error' });
  });

  it('handlers run in order, and the first one that answers stops the chain', async () => {
    const calls: string[] = [];
    const pass: ErrorHandler = async (context, next) => {
      calls.push('pass');
      return next();
    };
    const maintenance: ErrorHandler = async ({ response }, next) => {
      calls.push('maintenance');
      return response.status === 503 ? { ok: false, error: 'Back in 5 minutes' } : next();
    };
    const never = vi.fn<ErrorHandler>();
    const client = createApiClient(server(reply(503)), [pass, maintenance, never]);

    await expect(client.get('/courses')).resolves.toEqual({ ok: false, error: 'Back in 5 minutes' });
    expect(calls).toEqual(['pass', 'maintenance']);
    expect(never).not.toHaveBeenCalled();
  });

  it('a handler gets the request and the response, and retry sends the next attempt', async () => {
    const send = server(reply(409), reply(200, 'saved'));
    const seen: Array<[string, number, number]> = [];
    const retryConflict: ErrorHandler = async ({ request, response, retry }, next) => {
      seen.push([request.url, request.attempt, response.status]);
      return response.status === 409 ? retry() : next();
    };
    const client = createApiClient(send, [retryConflict]);

    await expect(client.get('/progress')).resolves.toEqual({ ok: true, data: 'saved' });
    expect(seen).toEqual([['/progress', 1, 409]]);
    expect(send).toHaveBeenNthCalledWith(1, { url: '/progress', attempt: 1 });
    expect(send).toHaveBeenNthCalledWith(2, { url: '/progress', attempt: 2 });
  });
});
