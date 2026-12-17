import type { Course, CourseRepository } from '../ports';

export interface HttpResponse {
  status: number;
  json(): Promise<unknown>;
}

export type FetchFn = (url: string) => Promise<HttpResponse>;

export function createRestCourseRepository(fetchFn: FetchFn, apiUrl: string): CourseRepository {
  return {
    async getById(id) {
      const response = await fetchFn(`${apiUrl}/courses/${encodeURIComponent(id)}`);
      if (response.status === 404) return null;
      if (response.status !== 200) throw new Error(`Course API responded with ${response.status}`);
      const body = (await response.json()) as { id: string; title: string };
      return { id: body.id, title: body.title };
    },
  };
}
