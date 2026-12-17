// Type checks: only tsc reads this file. A line under @ts-expect-error must be an error.
import { completeLesson } from '../../src/complete-lesson.js';
import { createMemoryStorage } from '../../src/memory-storage.js';
import type { ProgressReader, ProgressStorage, ProgressWriter } from '../../src/progress-store.js';
import { progressSummary } from '../../src/progress-summary.js';
import { createSnapshotStorage } from '../../src/snapshot-storage.js';

// Reading and writing are separate small interfaces.
expectTypeOf<keyof ProgressReader>().toEqualTypeOf<'load'>();
expectTypeOf<keyof ProgressWriter>().toEqualTypeOf<'save' | 'clear'>();

// The full storage is both.
const full: ProgressStorage = createMemoryStorage();
export const asReader: ProgressReader = full;
export const asWriter: ProgressWriter = full;

// The snapshot is only a reader: there is no save to call by mistake.
const snapshot = createSnapshotStorage({});
expectTypeOf(snapshot).toEqualTypeOf<ProgressReader>();
// @ts-expect-error a read-only storage has no save
void snapshot.save;
// @ts-expect-error a read-only storage cannot go where writing is needed
void completeLesson(snapshot, 'ts', 'l1', 5);

// The summary asks only for what it uses.
expectTypeOf<Parameters<typeof progressSummary>[0]>().toEqualTypeOf<ProgressReader>();
