import type { CompleteExercise, CompletionInput, CompletionResult } from '../application/ports';

export interface ExercisePanel {
  submit(input: CompletionInput): Promise<string>;
}

function message(result: CompletionResult): string {
  switch (result.status) {
    case 'failed':
      return `Score ${result.score} of ${result.passingScore} needed`;
    case 'already-completed':
      return 'Already done';
    case 'exercise-completed':
      return `Exercise done: ${result.completed} of ${result.total}`;
    case 'course-completed':
      return `Course completed! Certificate ${result.certificateId}`;
  }
}

export function createExercisePanel(completeExercise: CompleteExercise): ExercisePanel {
  return {
    async submit(input) {
      try {
        return message(await completeExercise(input));
      } catch {
        return 'Could not save progress';
      }
    },
  };
}
