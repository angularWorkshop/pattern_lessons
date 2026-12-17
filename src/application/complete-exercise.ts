import { isCourseComplete, isPassed, recordCompletion } from '../domain/course-progress';
import type { CertificateIssuer, Clock, CompleteExercise, ProgressStore } from './ports';

export function createCompleteExercise(deps: {
  progress: ProgressStore;
  certificates: CertificateIssuer;
  clock: Clock;
}): CompleteExercise {
  return async ({ studentId, courseId, exerciseId, score }) => {
    const before = await deps.progress.load(studentId, courseId);
    if (!isPassed(before, score)) return { status: 'failed', score, passingScore: before.passingScore };
    const after = recordCompletion(before, exerciseId);
    if (after === before) return { status: 'already-completed' };
    await deps.progress.save(after);
    if (!isCourseComplete(after)) {
      return { status: 'exercise-completed', completed: after.completed.length, total: after.exerciseIds.length };
    }
    const certificateId = await deps.certificates.issue(studentId, courseId, deps.clock.now().toISOString());
    return { status: 'course-completed', certificateId };
  };
}
