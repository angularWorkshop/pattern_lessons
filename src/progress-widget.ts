import type { TypedEmitter, Unsubscribe } from './emitter.js';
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
export class ProgressWidget {
  private summary: ProgressSummary = { done: 0, total: 0 };
  private timer: ReturnType<typeof setInterval> | undefined;
  private unsubscribes: Unsubscribe[] = [];
  private destroyed = false;

  constructor(private readonly deps: ProgressWidgetDeps) {}

  async mount(): Promise<void> {
    const { events, analytics } = this.deps;
    this.unsubscribes.push(events.on('exercise-completed', () => this.onExerciseCompleted()));
    this.unsubscribes.push(events.on('course-completed', () => this.onCourseCompleted()));
    this.timer = setInterval(() => analytics.track('progress-widget:visible'), HEARTBEAT_MS);

    const summary = await this.deps.loadSummary();
    if (this.destroyed) return;
    this.summary = summary;
    this.render();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const unsubscribe of this.unsubscribes) unsubscribe();
    this.unsubscribes = [];
    clearInterval(this.timer);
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
