import { buildSummary } from './progress-summary';
import type { CompletionResult, CourseOutline, CourseProgress, ProgressDeps, ProgressSummary } from './subsystems';

interface LoadedCourse {
  outline: CourseOutline;
  completed: Set<string>;
}

export class CourseProgressFacade implements CourseProgress {
  private course: LoadedCourse | null = null;

  constructor(
    private readonly deps: ProgressDeps,
    private readonly userId: string,
  ) {}

  async load(courseId: string): Promise<ProgressSummary> {
    const [outline, completed] = await Promise.all([
      this.deps.catalog.getOutline(courseId),
      this.deps.store.loadCompleted(this.userId, courseId),
    ]);
    this.course = { outline, completed: new Set(completed) };
    return this.getSummary();
  }

  getSummary(): ProgressSummary {
    const course = this.loaded();
    return buildSummary(course.outline, course.completed);
  }

  async completeExercise(exerciseId: string): Promise<CompletionResult> {
    const course = this.loaded();
    const { outline, completed } = course;
    if (!outline.exercises.some((exercise) => exercise.id === exerciseId)) {
      throw new Error(`Unknown exercise: ${exerciseId}`);
    }
    if (completed.has(exerciseId)) {
      return { summary: this.getSummary(), badges: [] };
    }

    await this.deps.store.markCompleted(this.userId, outline.courseId, exerciseId);
    completed.add(exerciseId);
    const summary = this.getSummary();

    let badges: string[] = [];
    try {
      badges = await this.deps.achievements.onProgress(this.userId, outline.courseId, summary.percent);
    } catch {
      badges = [];
    }
    return { summary, badges };
  }

  private loaded(): LoadedCourse {
    if (!this.course) throw new Error('Course is not loaded');
    return this.course;
  }
}
