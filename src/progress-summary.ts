import type { CourseOutline, ProgressSummary } from './subsystems';

export function buildSummary(outline: CourseOutline, completedIds: ReadonlySet<string>): ProgressSummary {
  const done = outline.exercises.filter((exercise) => completedIds.has(exercise.id));
  const next = outline.exercises.find((exercise) => !completedIds.has(exercise.id));
  const total = outline.exercises.length;
  return {
    courseId: outline.courseId,
    title: outline.title,
    completed: done.length,
    total,
    percent: total === 0 ? 0 : Math.round((done.length / total) * 100),
    nextExerciseId: next?.id ?? null,
  };
}
