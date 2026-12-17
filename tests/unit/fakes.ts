import { vi } from 'vitest';
import type { CourseOutline, ProgressDeps } from '../../src/subsystems';

export const outline: CourseOutline = {
  courseId: 'patterns',
  title: 'Design Patterns',
  exercises: [
    { id: 'e1', title: 'Strategy' },
    { id: 'e2', title: 'State' },
    { id: 'e3', title: 'Command' },
  ],
};

// Fake subsystems. `log` records every call to any of them in order.
export function fakeDeps(completed: Record<string, string[]> = {}, badges: string[] = []) {
  const log: string[] = [];
  const saved: Record<string, string[]> = structuredClone(completed);
  const catalog = {
    getOutline: vi.fn(async (courseId: string) => {
      log.push(`catalog.getOutline ${courseId}`);
      return structuredClone(outline);
    }),
  };
  const store = {
    loadCompleted: vi.fn(async (userId: string, courseId: string) => {
      log.push(`store.loadCompleted ${userId} ${courseId}`);
      return [...(saved[userId] ?? [])];
    }),
    markCompleted: vi.fn(async (userId: string, courseId: string, exerciseId: string) => {
      log.push(`store.markCompleted ${userId} ${courseId} ${exerciseId}`);
      saved[userId] = [...(saved[userId] ?? []), exerciseId];
    }),
  };
  const achievements = {
    onProgress: vi.fn(async (userId: string, courseId: string, percent: number) => {
      log.push(`achievements.onProgress ${userId} ${courseId} ${percent}`);
      return badges;
    }),
  };
  const deps: ProgressDeps = { catalog, store, achievements };
  return { deps, catalog, store, achievements, log, saved };
}
