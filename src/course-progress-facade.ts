import { buildSummary } from './progress-summary';
import type { CompletionResult, CourseProgress, ProgressDeps, ProgressSummary } from './subsystems';

// TODO: one simple entry point to the catalog, the progress store and achievements.
// The lesson page calls only these three methods and knows nothing about the subsystems.
export class CourseProgressFacade implements CourseProgress {
  constructor(
    private readonly deps: ProgressDeps,
    private readonly userId: string,
  ) {}

  async load(courseId: string): Promise<ProgressSummary> {
    throw new Error('Not implemented: load');
  }

  getSummary(): ProgressSummary {
    throw new Error('Not implemented: getSummary');
  }

  async completeExercise(exerciseId: string): Promise<CompletionResult> {
    throw new Error('Not implemented: completeExercise');
  }
}
