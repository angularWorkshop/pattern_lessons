import type { ProgressTracker, Registry, Services } from './services.js';
import { consoleLogger, httpProgressApi, systemClock } from './singletons.js';

// The old version: it reaches for the singletons directly, so a test cannot swap them.
export async function completeLesson(lessonId: string): Promise<void> {
  await httpProgressApi.saveProgress(lessonId, 100);
  consoleLogger.info(`Lesson ${lessonId} completed at ${systemClock.now()}`);
}

// TODO: the same behavior, but every service comes from the registry. Then remove completeLesson.
export function createProgressTracker(registry: Registry<Services>): ProgressTracker {
  throw new Error(`Not implemented: progress tracker (${typeof registry})`);
}
