import type { Progress } from './progress.js';

// TODO: every storage has to implement all three methods, even one that can only read.
// Split the interface by what the calling code needs, so a read-only storage has nothing to fake.
export interface ProgressStorage {
  load(courseId: string): Promise<Progress | null>;
  save(progress: Progress): Promise<void>;
  clear(courseId: string): Promise<void>;
}
