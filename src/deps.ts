// Roles the services depend on. The services know these interfaces, not fetch or Date.
export interface Clock {
  now(): Date;
}

export interface HttpClient {
  get<T>(url: string): Promise<T>;
  post(url: string, body: unknown): Promise<void>;
}

export interface ServiceDeps {
  clock: Clock;
  http: HttpClient;
}

// The real implementations. The app passes them in; tests pass fakes.
export const systemClock: Clock = { now: () => new Date() };

export const fetchHttpClient: HttpClient = {
  async get<T>(url: string) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`GET ${url} failed: ${response.status}`);
    return (await response.json()) as T;
  },
  async post(url, body) {
    const response = await fetch(url, { method: 'POST', body: JSON.stringify(body) });
    if (!response.ok) throw new Error(`POST ${url} failed: ${response.status}`);
  },
};

export interface Deadline {
  lessonTitle: string;
  dueAt: string;
}
