// One row of the enrollment export: a student and their progress in one course.
export interface Enrollment {
  student: string;
  courseId: string;
  done: number;
  total: number;
  finishedAt: string | null;
}

// The three functions of the certificate module, under their role names.
// Your checks in tests/student/ receive an object of this shape.
export interface CertificateRules {
  parseEnrollment(line: string): Enrollment;
  canIssueCertificate(enrollment: Enrollment): boolean;
  formatCertificateLine(enrollment: Enrollment): string;
}
