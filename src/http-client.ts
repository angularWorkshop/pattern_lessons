import type { FetchLike } from './fake-fetch';

export interface ClientConfig {
  baseUrl: string;
  timeoutMs: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface HttpClient {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
}

// TODO: a GET client where every request has a time limit and can be canceled.
export function createHttpClient(fetchFn: FetchLike, config: ClientConfig): HttpClient {
  throw new Error('Not implemented: createHttpClient');
}
