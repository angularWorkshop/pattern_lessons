import { vi } from 'vitest';
import type { KeyValueStorage } from '../../src/adapters/storage-enrollment-store';
import type { Clock, Course, CourseRepository } from '../../src/ports';

export const API = 'https://api.edutec.test';
export const NOW = new Date('2026-12-17T09:30:00.000Z');

export const fixedClock: Clock = { now: () => NOW };

export function memoryCourses(courses: Course[]): CourseRepository {
  return { getById: vi.fn(async (id: string) => courses.find((c) => c.id === id) ?? null) };
}

export function memoryStorage(): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

export function fakeFetch(courses: Course[]) {
  return vi.fn(async (url: string) => {
    const id = decodeURIComponent(url.slice(`${API}/courses/`.length));
    const course = courses.find((c) => c.id === id);
    return course ? { status: 200, json: async () => course } : { status: 404, json: async () => ({}) };
  });
}
