// The part of fetch's response that the lesson page uses.
export interface FetchResponse {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

// Anything that can request a URL: the real fetch in the app, a fake in tests.
export type Fetcher = (url: string) => Promise<FetchResponse>;

// The real network. It reads the global fetch at call time.
export const browserFetcher: Fetcher = (url) => fetch(url);

export interface OutlineDto {
  title: string;
  blocks?: string[];
  duration_sec?: number;
}

export interface LessonOutline {
  title: string;
  blocks: string[];
  minutes: number;
}

export interface LessonHeader {
  title: string;
  summary: string;
}
