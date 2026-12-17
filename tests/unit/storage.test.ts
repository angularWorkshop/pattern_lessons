import { completeLesson } from '../../src/complete-lesson.js';
import { createMemoryStorage } from '../../src/memory-storage.js';
import type { Progress } from '../../src/progress.js';
import { progressSummary } from '../../src/progress-summary.js';
import { createSnapshotStorage } from '../../src/snapshot-storage.js';

const ts = (doneLessonIds: string[]): Progress => ({ courseId: 'ts', totalLessons: 5, doneLessonIds });

describe('snapshot storage', () => {
  it('reads a copy of the progress, so changing the result changes nothing', async () => {
    const snapshot = createSnapshotStorage({ ts: ts(['l1', 'l2']) });

    const first = await snapshot.load('ts');
    first!.doneLessonIds.push('l3');

    expect(await snapshot.load('ts')).toEqual(ts(['l1', 'l2']));
  });

  it('returns null for a course it does not have', async () => {
    expect(await createSnapshotStorage({}).load('vue')).toBeNull();
  });

  it('has no methods for writing at all', () => {
    const snapshot = createSnapshotStorage({ ts: ts([]) });

    expect(Object.keys(snapshot)).toEqual(['load']);
    expect('save' in snapshot).toBe(false);
    expect('clear' in snapshot).toBe(false);
  });
});

describe('progressSummary', () => {
  it('describes progress through a snapshot', async () => {
    const snapshot = createSnapshotStorage({ ts: ts(['l1', 'l2', 'l3']), vue: { ...ts(['a', 'b']), courseId: 'vue', totalLessons: 2 } });

    expect(await progressSummary(snapshot, 'ts', 5)).toBe('3 of 5 lessons done');
    expect(await progressSummary(snapshot, 'vue', 2)).toBe('Course completed');
  });

  it('a course with no progress in a snapshot is Not started', async () => {
    expect(await progressSummary(createSnapshotStorage({}), 'ts', 5)).toBe('Not started');
  });

  it('never writes, even for a course seen for the first time', async () => {
    const storage = createMemoryStorage();
    const save = vi.spyOn(storage, 'save');
    const clear = vi.spyOn(storage, 'clear');

    expect(await progressSummary(storage, 'ts', 5)).toBe('Not started');

    expect(save).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(await storage.load('ts')).toBeNull();
  });
});

describe('the full storage still reads and writes', () => {
  it('completeLesson adds the lesson once and saves', async () => {
    const storage = createMemoryStorage([ts(['l1'])]);

    await completeLesson(storage, 'ts', 'l2', 5);
    await completeLesson(storage, 'ts', 'l2', 5);

    expect(await storage.load('ts')).toEqual(ts(['l1', 'l2']));
    expect(await progressSummary(storage, 'ts', 5)).toBe('2 of 5 lessons done');
  });

  it('completeLesson starts progress for a new course', async () => {
    const storage = createMemoryStorage();

    expect(await completeLesson(storage, 'ts', 'l1', 5)).toEqual(ts(['l1']));
  });

  it('clear removes the progress of one course', async () => {
    const storage = createMemoryStorage([ts(['l1']), { ...ts([]), courseId: 'vue' }]);

    await storage.clear('ts');

    expect(await storage.load('ts')).toBeNull();
    expect(await storage.load('vue')).not.toBeNull();
  });
});
