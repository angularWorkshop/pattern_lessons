import type { WidgetEvent } from './sdk-types';
import type { CourseSource } from './widget-types';

export function withEvents(
  source: CourseSource,
  emit: (event: WidgetEvent) => void,
  now: () => number,
): CourseSource {
  const safeEmit = (event: WidgetEvent) => {
    try {
      emit(event);
    } catch {
      // a broken partner handler must not break the widget
    }
  };

  return {
    async load(courseId) {
      const startedAt = now();
      safeEmit({ type: 'load-start', courseId });
      try {
        const card = await source.load(courseId);
        safeEmit({ type: 'load-success', courseId, ms: now() - startedAt });
        return card;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        safeEmit({ type: 'load-error', courseId, message });
        throw error;
      }
    },
  };
}
