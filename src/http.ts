export interface ApiRequest {
  url: string;
  // 1 for the first try, 2 for the first retry, and so on.
  attempt: number;
}

export interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

export type Send = (request: ApiRequest) => Promise<ApiResponse>;

export type ApiResult = { ok: true; data: unknown } | { ok: false; error: string };

export interface ErrorContext {
  request: ApiRequest;
  response: ApiResponse;
  // Sends the same request again (attempt + 1) through the whole client.
  retry: () => Promise<ApiResult>;
}

export type ErrorHandler = (context: ErrorContext, next: () => Promise<ApiResult>) => Promise<ApiResult>;
