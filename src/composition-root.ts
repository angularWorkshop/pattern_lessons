import { createEnrollInCourse, type EnrollInCourse } from './enroll';
import { createRestCourseRepository, type FetchFn } from './adapters/rest-course-repository';
import { createStorageEnrollmentStore, type KeyValueStorage } from './adapters/storage-enrollment-store';
import { systemClock } from './adapters/system-clock';
import type { Clock, CourseRepository, EnrollmentStore } from './ports';

export interface AppConfig {
  apiUrl: string;
  fetchFn: FetchFn;
  storage: KeyValueStorage;
}

export interface Adapters {
  courses: CourseRepository;
  enrollments: EnrollmentStore;
  clock: Clock;
}

export interface App {
  adapters: Adapters;
  enrollInCourse: EnrollInCourse;
}

export function createApp(config: AppConfig, overrides: Partial<Adapters> = {}): App {
  if (!config.apiUrl) throw new Error('apiUrl is required');
  const adapters: Adapters = {
    courses: overrides.courses ?? createRestCourseRepository(config.fetchFn, config.apiUrl),
    enrollments: overrides.enrollments ?? createStorageEnrollmentStore(config.storage),
    clock: overrides.clock ?? systemClock,
  };
  return { adapters, enrollInCourse: createEnrollInCourse(adapters) };
}
