import type { TypedEmitter } from './emitter.js';

// Event name -> payload. A `type`, not an `interface`: only a type literal fits `Record<string, unknown>`.
export type ProgressEvents = {
  'exercise-completed': { exerciseId: string; topicId: string };
  'topic-completed': { topicId: string };
  'course-completed': { courseId: string };
};

// The progress module only publishes events: it needs `emit` and nothing else.
export type ProgressPublisher = Pick<TypedEmitter<ProgressEvents>, 'emit'>;
