import type { Course, FindCourses } from './catalog';
import { debounce } from './debounce';

export const SEARCH_DELAY_MS = 300;

export interface SearchCallbacks {
  onResults(courses: Course[]): void;
  onError(error: unknown): void;
}

export interface Search {
  input(text: string): void;
  dispose(): void;
}

export function createSearch(find: FindCourses, callbacks: SearchCallbacks): Search {
  let current: AbortController | null = null;

  const run = debounce((query: string) => {
    current?.abort();
    current = null;
    if (query === '') {
      callbacks.onResults([]);
      return;
    }

    const controller = new AbortController();
    current = controller;
    find(query, controller.signal).then(
      (courses) => {
        if (current === controller) callbacks.onResults(courses);
      },
      (error: unknown) => {
        if (current === controller) callbacks.onError(error);
      },
    );
  }, SEARCH_DELAY_MS);

  return {
    input: (text) => run(text.trim()),
    dispose: () => {
      run.cancel();
      current?.abort();
      current = null;
    },
  };
}
