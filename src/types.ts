export type AsyncFn<A extends unknown[], R> = (...args: A) => Promise<R>;

// A cached function has the same call shape plus two ways to forget answers.
export type CachedFn<A extends unknown[], R> = AsyncFn<A, R> & {
  invalidate(...args: A): void;
  clear(): void;
};

export interface Clock {
  now(): number; // milliseconds
}

export interface Course {
  id: string;
  title: string;
}

export interface CatalogApi {
  getCourse(id: string): Promise<Course>;
  search(query: string, page: number): Promise<Course[]>;
  renameCourse(id: string, title: string): Promise<void>;
}

export interface Catalog {
  getCourse(id: string): Promise<Course>;
  search(query: string, page: number): Promise<Course[]>;
  renameCourse(id: string, title: string): Promise<void>;
}
