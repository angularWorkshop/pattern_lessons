import type { Course, CourseProgress } from '../domain/course';

export interface CourseCatalog {
  getCourse(courseId: string): Promise<Course | null>;
}

export interface ProgressStore {
  load(userId: string, courseId: string): Promise<CourseProgress | null>;
  save(progress: CourseProgress): Promise<void>;
}

export interface Clock {
  now(): Date;
}

export interface RuntimePorts {
  catalog: CourseCatalog;
  progress: ProgressStore;
  clock: Clock;
}
