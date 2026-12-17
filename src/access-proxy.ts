import { checkReportAccess } from './access-policy';
import { AccessDeniedError, type AuditEntry, type ReportGenerator, type User } from './report';

export function createReportAccessProxy(
  real: ReportGenerator,
  currentUser: () => User | null,
  audit: (entry: AuditEntry) => void,
): ReportGenerator {
  return {
    async generate(courseId, format) {
      const user = currentUser();
      const decision = checkReportAccess(user, format);
      audit({ userId: user?.id ?? null, courseId, format, allowed: decision.allowed });
      if (!decision.allowed) throw new AccessDeniedError(decision.reason, decision.message);
      return real.generate(courseId, format);
    },
  };
}
