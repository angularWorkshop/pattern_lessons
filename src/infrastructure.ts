// Roles and their real implementations. Only the composition root creates the real ones.

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post(path: string, body: unknown): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface Logger {
  info(message: string): void;
}

export interface Adapters {
  http: HttpClient;
  clock: Clock;
  logger: Logger;
}

export function createFetchHttpClient(baseUrl: string): HttpClient {
  return {
    async get<T>(path: string) {
      const response = await fetch(`${baseUrl}${path}`);
      if (!response.ok) throw new Error(`GET ${path} failed: ${response.status}`);
      return (await response.json()) as T;
    },
    async post(path, body) {
      const response = await fetch(`${baseUrl}${path}`, { method: 'POST', body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`POST ${path} failed: ${response.status}`);
    },
  };
}

export const systemClock: Clock = { now: () => new Date() };

export function createConsoleLogger(prefix: string): Logger {
  return { info: (message) => console.info(`${prefix} ${message}`) };
}
