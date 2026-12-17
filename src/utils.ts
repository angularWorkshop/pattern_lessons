import type { CourseProgress } from './domain/certificate';

// TODO: a shared "utils" file has no layer. Move each function to the layer it belongs to and delete this file.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function canIssueCertificate(progress: CourseProgress): boolean {
  return (
    progress.totalExercises > 0 &&
    progress.completedExercises >= progress.totalExercises &&
    progress.finalProjectPassed
  );
}

export function formatIssuedDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
