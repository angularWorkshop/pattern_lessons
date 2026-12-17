import type { CourseOutline } from './course.js';
import type { ProgressPublisher } from './events.js';

export interface CourseProgress {
  complete(exerciseId: string): void;
}

// TODO: remember completed exercises and publish progress events.
// The module does not know who listens: it only calls events.emit().
export function createCourseProgress(course: CourseOutline, events: ProgressPublisher): CourseProgress {
  throw new Error('Not implemented: createCourseProgress');
}
