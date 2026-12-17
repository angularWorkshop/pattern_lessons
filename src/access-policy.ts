import type { AccessDecision, ReportFormat, User } from './report';

// TODO: decide whether this user may download a report in this format.
export function checkReportAccess(user: User | null, format: ReportFormat): AccessDecision {
  throw new Error('Not implemented: checkReportAccess');
}
