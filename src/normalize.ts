import type { CourseTreeDto } from './course-tree';
import type { NormalizedCourse } from './entities';

// TODO: turn the nested course tree into flat tables linked by ids.
export function normalizeCourse(dto: CourseTreeDto): NormalizedCourse {
  void dto;
  throw new Error('Not implemented: normalizeCourse');
}
