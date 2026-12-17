import { DEFAULT_COVER, type CourseCardModel, type CourseLevel } from './course-card';
import type { ApiCourseDto } from './courses-api';

// TODO: turn one course from the API into the card model the catalog uses.
// Look at the comments in courses-api.ts and course-card.ts: kopecks, codes and missing fields.
export function toCourseCardModel(dto: ApiCourseDto): CourseCardModel {
  throw new Error('Not implemented: toCourseCardModel');
}
