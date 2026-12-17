import { checkReportAccess } from './access-policy';
import { AccessDeniedError, type AuditEntry, type ReportGenerator, type User } from './report';

// TODO: return a ReportGenerator that checks access before letting a call through to the real one.
export function createReportAccessProxy(
  real: ReportGenerator,
  currentUser: () => User | null,
  audit: (entry: AuditEntry) => void,
): ReportGenerator {
  throw new Error('Not implemented: createReportAccessProxy');
}
