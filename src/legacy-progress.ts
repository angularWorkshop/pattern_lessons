import type { Clock, ProgressStore } from './progress-store';

// The old progress module. Read it to see the problem; the new code does not use it.
// - completeExercise changes the data and returns the new percent;
// - nextExercise answers a question and marks the exercise as opened on the way;
// - percent counts and quietly drops ids that are not in the course.
export class LegacyProgress {
  constructor(
    private readonly store: ProgressStore,
    private readonly clock: Clock,
  ) {}

  completeExercise(id: string): number {
    const data = this.store.read();
    if (!data.completed.includes(id)) this.store.write({ ...data, completed: [...data.completed, id] });
    return this.percent();
  }

  nextExercise(): string | null {
    const data = this.store.read();
    const next = data.exerciseIds.find((id) => !data.completed.includes(id)) ?? null;
    if (next) this.store.write({ ...data, lastOpened: { id: next, at: this.clock.now() } });
    return next;
  }

  percent(): number {
    const data = this.store.read();
    const completed = data.completed.filter((id) => data.exerciseIds.includes(id));
    if (completed.length !== data.completed.length) this.store.write({ ...data, completed });
    return data.exerciseIds.length === 0 ? 0 : Math.round((completed.length / data.exerciseIds.length) * 100);
  }
}
