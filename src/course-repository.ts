import type { Course } from './course';

export interface CourseRepository {
  list(): Promise<Course[]>;
  getById(id: string): Promise<Course | null>;
}

export class CourseRepositoryError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'CourseRepositoryError';
  }
}
