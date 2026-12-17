import type { CourseCard, CourseDtoV1 } from '../widget-types';

// TODO: turn a course of the old API into a CourseCard; reject data you cannot read.
export function courseFromV1(dto: CourseDtoV1): CourseCard {
  throw new Error('Not implemented: courseFromV1');
}
