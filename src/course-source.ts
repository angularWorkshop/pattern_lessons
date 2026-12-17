import { courseFromV1 } from './adapters/course-v1';
import { courseFromV2 } from './adapters/course-v2';
import type { CourseDtoV1, CourseDtoV2, CourseSource, HttpGet, SourceConfig } from './widget-types';

export function createCourseSource(config: SourceConfig, http: HttpGet): CourseSource {
  switch (config.api) {
    case 'v1':
      return {
        async load(courseId) {
          const dto = (await http(`${config.baseUrl}/api/v1/courses/${courseId}`)) as CourseDtoV1;
          return courseFromV1(dto);
        },
      };
    case 'v2':
      return {
        async load(courseId) {
          const body = (await http(`${config.baseUrl}/v2/courses/${courseId}?include=lessons`)) as { data: CourseDtoV2 };
          return courseFromV2(body.data);
        },
      };
    default:
      throw new Error(`Unsupported API version: ${config.api}`);
  }
}
