import type { Course, Exercise, OutlineEntry } from './course.js';

// TODO: walk the course tree without building a flat array first.
// The caller writes `for (const entry of outline(course))` and may stop at any moment with break.

export function outline(course: Course): Iterable<OutlineEntry> {
  throw new Error('Not implemented: outline');
}

export function* exercisesOf(course: Course): Generator<Exercise> {
  throw new Error('Not implemented: exercisesOf');
}

export function nextExercise(course: Course, currentId: string): Exercise | null {
  throw new Error('Not implemented: nextExercise');
}
