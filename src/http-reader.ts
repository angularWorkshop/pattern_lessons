import type { Progress, ProgressReader } from './progress-reader.js';

export interface HttpResponse {
  status: number;
  json(): Promise<unknown>;
}

export type HttpGet = (url: string) => Promise<HttpResponse>;

// Progress from the platform API: GET /progress lists courses, GET /progress/<id> returns one.
export function createHttpProgressReader(get: HttpGet): ProgressReader {
  return {
    async load(courseId) {
      const response = await get(`/progress/${encodeURIComponent(courseId)}`);
      if (response.status === 404) return null;
      if (response.status !== 200) throw new Error(`Progress request failed: ${response.status}`);
      return (await response.json()) as Progress;
    },
    async listCourses() {
      const response = await get('/progress');
      if (response.status !== 200) throw new Error(`Progress request failed: ${response.status}`);
      const ids = (await response.json()) as string[];
      return [...ids].sort();
    },
  };
}
