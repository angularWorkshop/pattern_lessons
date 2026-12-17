import type { CertificateRules, Enrollment } from '../../../src/enrollment.js';

// Broken versions of the certificate module. Each has one real bug; your checks must catch every one.

const parse = (line: string, trim = true): Enrollment => {
  const fields = line.split(';').map((field) => (trim ? field.trim() : field));
  if (fields.length !== 4) throw new Error(`Bad enrollment line: ${line}`);
  const [student, courseId, progress, finishedAt] = fields as [string, string, string, string];
  const [done, total] = progress.split('/').map(Number);
  return { student, courseId, done: done ?? 0, total: total ?? 0, finishedAt: finishedAt || null };
};

const correct: CertificateRules = {
  parseEnrollment: (line) => parse(line),
  canIssueCertificate: (e) => e.total > 0 && e.done >= e.total && e.finishedAt !== null,
  formatCertificateLine: (e) => `${e.student}: ${e.courseId}, finished ${e.finishedAt}`,
};

export const issuesWithoutFinishDate: CertificateRules = {
  ...correct,
  canIssueCertificate: (e) => e.total > 0 && e.done >= e.total,
};

export const needsMoreThanAllLessons: CertificateRules = {
  ...correct,
  canIssueCertificate: (e) => e.total > 0 && e.done > e.total && e.finishedAt !== null,
};

export const keepsSpacesAroundFields: CertificateRules = {
  ...correct,
  parseEnrollment: (line) => parse(line, false),
};

export const emptyDateIsNotNull: CertificateRules = {
  ...correct,
  parseEnrollment: (line) => ({ ...parse(line), finishedAt: line.split(';')[3]?.trim() ?? null }),
};
