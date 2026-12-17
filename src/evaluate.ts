import type { Course } from './course.js';
import type { Filter } from './filter.js';
import { parseFilter } from './parse.js';

type Compare = Extract<Filter, { kind: 'compare' }>;

function compare(node: Compare, course: Course): boolean {
  if (node.field === 'tag') {
    const has = course.tags.includes(String(node.value));
    return node.op === '!=' ? !has : has;
  }
  const actual = course[node.field];
  switch (node.op) {
    case '=':
      return actual === node.value;
    case '!=':
      return actual !== node.value;
    case '<':
      return actual < node.value;
    case '>':
      return actual > node.value;
  }
}

export function evaluate(filter: Filter, course: Course): boolean {
  switch (filter.kind) {
    case 'compare':
      return compare(filter, course);
    case 'not':
      return !evaluate(filter.operand, course);
    case 'and':
      return evaluate(filter.left, course) && evaluate(filter.right, course);
    case 'or':
      return evaluate(filter.left, course) || evaluate(filter.right, course);
    default: {
      const unknown: never = filter;
      throw new Error(`Unknown filter kind: ${(unknown as { kind: string }).kind}`);
    }
  }
}

export function filterCourses(courses: Course[], query: string): Course[] {
  const filter = parseFilter(query);
  return courses.filter((course) => evaluate(filter, course));
}
