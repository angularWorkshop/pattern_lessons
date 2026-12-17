import { expectTypeOf } from 'vitest';
import { TypedEmitter } from '../../src/emitter.js';
import type { ProgressEvents } from '../../src/events.js';

const events = new TypedEmitter<ProgressEvents>();

events.on('exercise-completed', (payload) => {
  expectTypeOf(payload).toEqualTypeOf<{ exerciseId: string; topicId: string }>();
});

const off = events.once('course-completed', () => {});
expectTypeOf(off).toEqualTypeOf<() => void>();

// @ts-expect-error there is no such event
events.on('lesson-opened', () => {});

// @ts-expect-error the payload belongs to another event
events.emit('topic-completed', { courseId: 'patterns' });

// @ts-expect-error the payload is required
events.emit('course-completed');
