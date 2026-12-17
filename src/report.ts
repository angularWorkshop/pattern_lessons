export type ReportFormat = 'pdf' | 'csv';

export interface Report {
  courseId: string;
  format: ReportFormat;
  bytes: number;
}

// Builds a progress report for a course. Expensive: it reads every student's progress.
export interface ReportGenerator {
  generate(courseId: string, format: ReportFormat): Promise<Report>;
}

export interface User {
  id: string;
  plan: 'free' | 'premium' | 'team';
  role: 'student' | 'admin';
}

export type DenyReason = 'unauthenticated' | 'plan' | 'format';

export type AccessDecision = { allowed: true } | { allowed: false; reason: DenyReason; message: string };

export class AccessDeniedError extends Error {
  constructor(
    readonly reason: DenyReason,
    message: string,
  ) {
    super(message);
    this.name = 'AccessDeniedError';
  }
}

export interface AuditEntry {
  userId: string | null;
  courseId: string;
  format: ReportFormat;
  allowed: boolean;
}
