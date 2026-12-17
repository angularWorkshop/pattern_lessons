import type { Course } from './course.js';
import type { Filter } from './filter.js';

// TODO: answer whether the course matches the filter tree.
export function evaluate(filter: Filter, course: Course): boolean {
  throw new Error('Not implemented: evaluate');
}

// TODO: the courses that match the query, in catalog order.
export function filterCourses(courses: Course[], query: string): Course[] {
  throw new Error('Not implemented: filterCourses');
}
