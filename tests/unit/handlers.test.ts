import type { ApiResponse } from '../../src/http.js';
import { createCourseApi } from '../../src/handlers.js';

const reply = (status: number, body: unknown = null, headers: Record<string, string> = {}): ApiResponse => ({
  status,
  headers,
  body,
});

function setup(...responses: ApiResponse[]) {
  const send = vi.fn(async () => responses.shift() ?? reply(200, 'late'));
  const deps = {
    auth: { refresh: vi.fn(async () => {}) },
    wait: vi.fn(async (_ms: number) => {}),
    report: vi.fn(),
  };
  return { send, deps, api: createCourseApi(send, deps) };
}

describe('createCourseApi', () => {
  it('401: refreshes the session once and repeats the request', async () => {
    const { send, deps, api } = setup(reply(401), reply(200, ['c1']));

    await expect(api.get('/me/courses')).resolves.toEqual({ ok: true, data: ['c1'] });
    expect(deps.auth.refresh).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('401 again after the refresh is not refreshed a second time', async () => {
    const { deps, api } = setup(reply(401), reply(401));

    await expect(api.get('/me/courses')).resolves.toEqual({ ok: false, error: 'Request failed with status 401' });
    expect(deps.auth.refresh).toHaveBeenCalledTimes(1);
  });

  it('401 with a failed refresh gives Session expired without repeating', async () => {
    const { send, deps, api } = setup(reply(401));
    deps.auth.refresh.mockRejectedValueOnce(new Error('refresh token expired'));

    await expect(api.get('/me/courses')).resolves.toEqual({ ok: false, error: 'Session expired' });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('429: waits Retry-After seconds and repeats', async () => {
    const { deps, api } = setup(reply(429, null, { 'retry-after': '2' }), reply(200, 'ok'));

    await expect(api.get('/catalog')).resolves.toEqual({ ok: true, data: 'ok' });
    expect(deps.wait).toHaveBeenCalledWith(2000);
  });

  it('429 without a usable Retry-After waits 1 second, and gives up after 3 attempts', async () => {
    const { send, deps, api } = setup(reply(429), reply(429, null, { 'retry-after': 'soon' }), reply(429));

    await expect(api.get('/catalog')).resolves.toEqual({ ok: false, error: 'Request failed with status 429' });
    expect(send).toHaveBeenCalledTimes(3);
    expect(deps.wait.mock.calls).toEqual([[1000], [1000]]);
  });

  it('404 gives an empty result instead of an error', async () => {
    const { api } = setup(reply(404));

    await expect(api.get('/courses/unknown')).resolves.toEqual({ ok: true, data: null });
  });

  it('5xx is reported with the url and still ends with the fallback result', async () => {
    const { deps, api } = setup(reply(502));

    await expect(api.get('/catalog')).resolves.toEqual({ ok: false, error: 'Request failed with status 502' });
    expect(deps.report).toHaveBeenCalledWith(502, '/catalog');
  });

  it('4xx errors are not reported and not repeated', async () => {
    const { send, deps, api } = setup(reply(400));

    await expect(api.get('/catalog')).resolves.toEqual({ ok: false, error: 'Request failed with status 400' });
    expect(deps.report).not.toHaveBeenCalled();
    expect(deps.auth.refresh).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledTimes(1);
  });
});
