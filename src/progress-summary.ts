import type { CourseOutline, ProgressSummary } from './subsystems';

// TODO: describe the progress of one course for the page: how much is done and what comes next.
export function buildSummary(outline: CourseOutline, completedIds: ReadonlySet<string>): ProgressSummary {
  throw new Error('Not implemented: buildSummary');
}
