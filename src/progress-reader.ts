export interface Progress {
  courseId: string;
  doneLessonIds: string[];
}

// What the progress page expects from any source of progress.
export interface ProgressReader {
  load(courseId: string): Promise<Progress | null>;
  listCourses(): Promise<string[]>;
}

// Creates a reader that already holds the given progress. Contract checks get one of these,
// so the same checks can run against every implementation.
export type ReaderFactory = (seed: Progress[]) => ProgressReader;
