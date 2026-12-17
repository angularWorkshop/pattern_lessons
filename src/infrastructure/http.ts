export interface HttpResponse {
  status: number;
  json(): Promise<unknown>;
}

export type FetchFn = (url: string, init?: { method: string; body: string }) => Promise<HttpResponse>;
