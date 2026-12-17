import type { ApiResult, ErrorHandler, Send } from './http.js';

export interface ApiClient {
  get(url: string): Promise<ApiResult>;
}

// TODO: a successful answer becomes data right away. Any other answer goes through the handlers
// in order: a handler either answers itself or passes the error on with next().
// If nobody answers, the client gives a fallback result.
export function createApiClient(send: Send, handlers: ErrorHandler[]): ApiClient {
  throw new Error('Not implemented: createApiClient');
}
