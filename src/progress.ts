import type { ProgressTracker, Registry, Services } from './services.js';

export function createProgressTracker(registry: Registry<Services>): ProgressTracker {
  const api = registry.get('api');
  const logger = registry.get('logger');
  const clock = registry.get('clock');
  return {
    async completeLesson(lessonId) {
      await api.saveProgress(lessonId, 100);
      logger.info(`Lesson ${lessonId} completed at ${clock.now()}`);
    },
  };
}
