import type { TypedEmitter } from './emitter.js';
import type { ProgressEvents } from './events.js';

export interface ProgressView {
  render(text: string): void;
}

export interface Analytics {
  track(name: string): void;
}

export interface ProgressSummary {
  done: number;
  total: number;
}

export interface ProgressWidgetDeps {
  events: TypedEmitter<ProgressEvents>;
  view: ProgressView;
  analytics: Analytics;
  loadSummary: () => Promise<ProgressSummary>;
}

export const HEARTBEAT_MS = 30_000;

// The progress widget in the course sidebar.
// TODO: users report that a closed widget keeps reacting to progress and keeps sending analytics.
// Find why and fix it: after destroy() nothing of this widget may stay alive.
export class ProgressWidget {
  private summary: ProgressSummary = { done: 0, total: 0 };
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly deps: ProgressWidgetDeps) {}

  async mount(): Promise<void> {
    const { events, analytics } = this.deps;
    events.on('exercise-completed', this.onExerciseCompleted.bind(this));
    events.on('course-completed', this.onCourseCompleted.bind(this));
    this.timer = setInterval(() => analytics.track('progress-widget:visible'), HEARTBEAT_MS);

    this.summary = await this.deps.loadSummary();
    this.render();
  }

  destroy(): void {
    this.deps.events.off('exercise-completed', this.onExerciseCompleted.bind(this));
    this.deps.analytics.track('progress-widget:closed');
  }

  private onExerciseCompleted(): void {
    this.summary = { ...this.summary, done: this.summary.done + 1 };
    this.render();
  }

  private onCourseCompleted(): void {
    this.deps.view.render('Course complete');
  }

  private render(): void {
    this.deps.view.render(`${this.summary.done} of ${this.summary.total} exercises`);
  }
}
