import type { HttpClient, Logger } from '../infrastructure.js';

export interface Course {
  id: string;
  title: string;
}

export interface CatalogService {
  list(): Promise<Course[]>;
}

// Loads the course list once and keeps it for the life of the service.
export function createCatalogService(deps: { http: HttpClient; logger: Logger }): CatalogService {
  let cached: Promise<Course[]> | undefined;
  return {
    list() {
      cached ??= deps.http.get<Course[]>('/courses').then((courses) => {
        deps.logger.info(`Loaded ${courses.length} courses`);
        return courses;
      });
      return cached;
    },
  };
}
