import type { Enrollment } from './enrollment.js';

export function parseEnrollment(line: string): Enrollment {
  const fields = line.split(';').map((field) => field.trim());
  if (fields.length !== 4) throw new Error(`Bad enrollment line: ${line}`);
  const [student, courseId, progress, finishedAt] = fields as [string, string, string, string];
  const [done, total] = progress.split('/').map(Number);
  return { student, courseId, done: done ?? 0, total: total ?? 0, finishedAt: finishedAt || null };
}

export function canIssueCertificate(enrollment: Enrollment): boolean {
  const allLessonsDone = enrollment.total > 0 && enrollment.done >= enrollment.total;
  return allLessonsDone && enrollment.finishedAt !== null;
}

export function formatCertificateLine(enrollment: Enrollment): string {
  return `${enrollment.student}: ${enrollment.courseId}, finished ${enrollment.finishedAt}`;
}

export function buildCertificateList(lines: string[]): string[] {
  const certificateLines: string[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const enrollment = parseEnrollment(line);
    if (canIssueCertificate(enrollment)) certificateLines.push(formatCertificateLine(enrollment));
  }
  return certificateLines;
}
