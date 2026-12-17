import type { WidgetEvent } from './sdk-types';
import type { CourseSource } from './widget-types';

// TODO: a CourseSource that loads through `source` and tells the partner how loading went.
export function withEvents(
  source: CourseSource,
  emit: (event: WidgetEvent) => void,
  now: () => number,
): CourseSource {
  throw new Error('Not implemented: withEvents');
}
