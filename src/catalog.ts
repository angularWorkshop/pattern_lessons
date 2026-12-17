export interface Course {
  id: string;
  title: string;
}

// Searches the catalog. Like fetch, it should stop when the signal aborts.
export type FindCourses = (query: string, signal: AbortSignal) => Promise<Course[]>;

export interface CatalogRequest {
  query: string;
  signal: AbortSignal;
  // Answers this request. Does nothing if it already ended.
  respond(courses: Course[]): void;
  fail(error: unknown): void;
}

// A catalog whose requests wait until the test answers them.
// With honorsAbort: false it behaves like a server that ignores the signal
// and may still answer after the request was aborted.
export function createFakeCatalog({ honorsAbort = true } = {}) {
  const requests: CatalogRequest[] = [];

  const find: FindCourses = (query, signal) =>
    new Promise<Course[]>((resolve, reject) => {
      if (honorsAbort) signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      requests.push({ query, signal, respond: resolve, fail: reject });
    });

  return {
    find,
    requests,
    request(index: number): CatalogRequest {
      const found = requests[index];
      if (!found) throw new Error(`No request number ${index}`);
      return found;
    },
  };
}
