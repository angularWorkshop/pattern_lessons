import type { CourseProgress } from '../../src/types';

export function course(id: string, fields: Partial<CourseProgress> = {}): CourseProgress {
  return {
    id,
    title: `Course ${id}`,
    totalExercises: 10,
    completedExercises: 3,
    lastActivityAt: '2026-12-01T10:00:00.000Z',
    pinned: false,
    ...fields,
  };
}

export function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}
