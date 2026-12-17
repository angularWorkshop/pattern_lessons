import type { AccessDecision, ReportFormat, User } from './report';

export function checkReportAccess(user: User | null, format: ReportFormat): AccessDecision {
  if (!user) return { allowed: false, reason: 'unauthenticated', message: 'Sign in to download reports' };
  if (user.role === 'admin') return { allowed: true };
  if (user.plan === 'free') {
    return { allowed: false, reason: 'plan', message: 'Reports are available on the Premium plan' };
  }
  if (format === 'csv' && user.plan !== 'team') {
    return { allowed: false, reason: 'format', message: 'CSV export is available on the Team plan' };
  }
  return { allowed: true };
}
