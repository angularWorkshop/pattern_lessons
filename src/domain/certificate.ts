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

export function canIssueCertificate(progress: CourseProgress): boolean {
  return (
    progress.totalExercises > 0 &&
    progress.completedExercises >= progress.totalExercises &&
    progress.finalProjectPassed
  );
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
