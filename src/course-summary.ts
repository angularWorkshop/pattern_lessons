import type { CourseNode } from './course-node';
import { toPercent } from './percent';

export function courseSummary(course: CourseNode, done: ReadonlySet<string>): string {
  const progress = course.progress(done);
  const next = course.firstUnfinished(done);
  const head = `${course.title}: ${progress.done}/${progress.total} exercises, ${toPercent(progress)}%.`;
  return next === null ? `${head} Course complete` : `${head} Next: ${next.title}`;
}
