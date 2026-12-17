import { canIssueCertificate } from '../utils';

export { canIssueCertificate };

export interface CourseProgress {
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  completedExercises: number;
  totalExercises: number;
  finalProjectPassed: boolean;
}

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
}

export function createCertificate(progress: CourseProgress, id: string, issuedAt: Date): Certificate {
  if (!canIssueCertificate(progress)) throw new Error(`Course is not finished: ${progress.courseId}`);
  return {
    id,
    studentId: progress.studentId,
    studentName: progress.studentName,
    courseId: progress.courseId,
    courseTitle: progress.courseTitle,
    issuedAt: issuedAt.toISOString(),
  };
}
