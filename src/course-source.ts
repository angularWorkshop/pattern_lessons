import type { CourseSource, HttpGet, SourceConfig } from './widget-types';

// TODO: pick how to load a course by the API version in the config; the caller only sees CourseSource.
export function createCourseSource(config: SourceConfig, http: HttpGet): CourseSource {
  throw new Error('Not implemented: createCourseSource');
}
