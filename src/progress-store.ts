import type { Progress } from './progress.js';

export interface ProgressReader {
  load(courseId: string): Promise<Progress | null>;
}

export interface ProgressWriter {
  save(progress: Progress): Promise<void>;
  clear(courseId: string): Promise<void>;
}

export type ProgressStorage = ProgressReader & ProgressWriter;
