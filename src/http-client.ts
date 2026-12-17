import { HttpError } from './errors';
import type { FetchLike } from './fake-fetch';
import { withTimeout } from './timeout';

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

export function createHttpClient(fetchFn: FetchLike, config: ClientConfig): HttpClient {
  return {
    get<T>(path: string, options: RequestOptions = {}): Promise<T> {
      return withTimeout(
        async (signal) => {
          const response = await fetchFn(config.baseUrl + path, { signal });
          if (!response.ok) throw new HttpError(response.status);
          return (await response.json()) as T;
        },
        options.timeoutMs ?? config.timeoutMs,
        options.signal,
      );
    },
  };
}
