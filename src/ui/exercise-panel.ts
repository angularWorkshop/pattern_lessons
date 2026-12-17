import type { CompleteExercise, CompletionInput } from '../application/ports';
import type { CourseProgress } from '../domain/course-progress';

export interface ExercisePanel {
  submit(input: CompletionInput): Promise<string>;
}

interface LegacyApi {
  loadProgress(studentId: string, courseId: string): Promise<CourseProgress>;
  saveProgress(progress: CourseProgress): Promise<void>;
  issueCertificate(studentId: string, courseId: string, completedAt: string): Promise<string>;
}

// The old panel: it shows messages and also owns every rule of completing a course.
export function createLegacyExercisePanel(api: LegacyApi): ExercisePanel {
  return {
    async submit({ studentId, courseId, exerciseId, score }) {
      try {
        const progress = await api.loadProgress(studentId, courseId);
        if (score < progress.passingScore) return `Score ${score} of ${progress.passingScore} needed`;
        if (!progress.exerciseIds.includes(exerciseId)) throw new Error(`Unknown exercise: ${exerciseId}`);
        if (progress.completed.includes(exerciseId)) return 'Already done';
        progress.completed.push(exerciseId);
        await api.saveProgress(progress);
        if (progress.exerciseIds.every((id) => progress.completed.includes(id))) {
          const certificateId = await api.issueCertificate(studentId, courseId, new Date().toISOString());
          return `Course completed! Certificate ${certificateId}`;
        }
        return `Exercise done: ${progress.completed.length} of ${progress.exerciseIds.length}`;
      } catch {
        return 'Could not save progress';
      }
    },
  };
}

// TODO: the new panel only calls the use case and turns its result into a message.
export function createExercisePanel(completeExercise: CompleteExercise): ExercisePanel {
  throw new Error(`Not implemented: createExercisePanel (${typeof completeExercise})`);
}
