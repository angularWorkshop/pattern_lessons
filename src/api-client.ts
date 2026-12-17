import type { ApiRequest, ApiResult, ErrorContext, ErrorHandler, Send } from './http.js';

export interface ApiClient {
  get(url: string): Promise<ApiResult>;
}

export function createApiClient(send: Send, handlers: ErrorHandler[]): ApiClient {
  const handle = (index: number, context: ErrorContext): Promise<ApiResult> => {
    const handler = handlers[index];
    if (!handler) {
      return Promise.resolve({ ok: false, error: `Request failed with status ${context.response.status}` });
    }
    return handler(context, () => handle(index + 1, context));
  };

  const request = async (req: ApiRequest): Promise<ApiResult> => {
    let response;
    try {
      response = await send(req);
    } catch {
      return { ok: false, error: 'Network error' };
    }
    if (response.status >= 200 && response.status < 300) return { ok: true, data: response.body };
    return handle(0, { request: req, response, retry: () => request({ ...req, attempt: req.attempt + 1 }) });
  };

  return { get: (url) => request({ url, attempt: 1 }) };
}
