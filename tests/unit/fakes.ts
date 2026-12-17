import { vi } from 'vitest';
import type { Course, CourseDto } from '../../src/course';
import type { CourseRepository } from '../../src/course-repository';

export const BASE = 'https://api.edutec.test';

export function dto(id: string, fields: Partial<CourseDto> = {}): CourseDto {
  return {
    id,
    title: `Course ${id}`,
    lessons_count: 12,
    price_cents: 4900,
    updated_at: '2026-12-01T10:00:00.000Z',
    ...fields,
  };
}

export function fakeFetch(routes: Record<string, { status: number; body?: unknown }>) {
  return vi.fn(async (url: string) => {
    const route = routes[url] ?? { status: 404, body: { message: 'Not found' } };
    return { status: route.status, json: async () => route.body };
  });
}

export function memoryRepository(courses: Course[]): CourseRepository {
  return {
    list: async () => courses.map((c) => ({ ...c })),
    getById: async (id) => courses.find((c) => c.id === id) ?? null,
  };
}

export function course(id: string, fields: Partial<Course> = {}): Course {
  return {
    id,
    title: `Course ${id}`,
    lessonCount: 12,
    price: 49,
    updatedAt: new Date('2026-12-01T10:00:00.000Z'),
    ...fields,
  };
}
