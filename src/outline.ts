import type { Course, Exercise, OutlineEntry } from './course.js';

export function outline(course: Course): Iterable<OutlineEntry> {
  return {
    *[Symbol.iterator]() {
      for (const section of course.sections) {
        yield { kind: 'section', id: section.id, title: section.title, depth: 0, path: [] };
        for (const topic of section.topics) {
          yield { kind: 'topic', id: topic.id, title: topic.title, depth: 1, path: [section.title] };
          for (const exercise of topic.exercises) {
            yield { kind: 'exercise', id: exercise.id, title: exercise.title, depth: 2, path: [section.title, topic.title] };
          }
        }
      }
    },
  };
}

export function* exercisesOf(course: Course): Generator<Exercise> {
  for (const section of course.sections) {
    for (const topic of section.topics) yield* topic.exercises;
  }
}

export function nextExercise(course: Course, currentId: string): Exercise | null {
  let found = false;
  for (const exercise of exercisesOf(course)) {
    if (found) return exercise;
    if (exercise.id === currentId) found = true;
  }
  if (!found) throw new Error(`Unknown exercise: ${currentId}`);
  return null;
}
