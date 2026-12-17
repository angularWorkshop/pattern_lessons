export interface HttpResponse {
  status: number;
  json(): Promise<unknown>;
}

export type FetchFn = (url: string) => Promise<HttpResponse>;
