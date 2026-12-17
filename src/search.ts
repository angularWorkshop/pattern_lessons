import type { Course, FindCourses } from './catalog';

export const SEARCH_DELAY_MS = 0;

export interface SearchCallbacks {
  onResults(courses: Course[]): void;
  onError(error: unknown): void;
}

export interface Search {
  input(text: string): void;
  dispose(): void;
}

// TODO: search the catalog as the student types. Do not send a request per keystroke,
// and never show results or errors of a query that is no longer current.
export function createSearch(find: FindCourses, callbacks: SearchCallbacks): Search {
  throw new Error('Not implemented: createSearch');
}
