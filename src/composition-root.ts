import type { EnrollInCourse } from './enroll';
import type { FetchFn } from './adapters/rest-course-repository';
import type { KeyValueStorage } from './adapters/storage-enrollment-store';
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

// TODO: the one place where real adapters are created and passed into the use case.
// Anything in overrides is used instead of the real adapter.
export function createApp(config: AppConfig, overrides: Partial<Adapters> = {}): App {
  throw new Error(`Not implemented: createApp (${config.apiUrl}, ${Object.keys(overrides).join(', ')})`);
}
