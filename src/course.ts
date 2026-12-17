export type ExerciseStatus = 'todo' | 'done' | 'skipped';

export interface Exercise {
  id: string;
  title: string;
  status: ExerciseStatus;
  score: number | null;
}

export interface Section {
  id: string;
  title: string;
  exercises: Exercise[];
}

export interface Course {
  id: string;
  title: string;
  sections: Section[];
}

export function validateCourse(course: Course): void {
  if (!course.id || !course.title.trim()) throw new Error('Course id and title are required');
  if (course.sections.length === 0) throw new Error('Course needs at least one section');
  const seen = new Set<string>();
  for (const section of course.sections) {
    if (section.exercises.length === 0) throw new Error(`Section ${section.id} has no exercises`);
    for (const exercise of section.exercises) {
      if (seen.has(exercise.id)) throw new Error(`Duplicate exercise id: ${exercise.id}`);
      seen.add(exercise.id);
      if (exercise.status === 'done' && (exercise.score === null || exercise.score < 0 || exercise.score > 100)) {
        throw new Error(`Exercise ${exercise.id} is done without a valid score`);
      }
      if (exercise.status !== 'done' && exercise.score !== null) {
        throw new Error(`Exercise ${exercise.id} has a score but is not done`);
      }
    }
  }
}

export function courseProgress(course: Course): { done: number; total: number; percent: number } {
  validateCourse(course);
  const exercises = course.sections.flatMap((s) => s.exercises);
  const counted = exercises.filter((e) => e.status !== 'skipped');
  const done = counted.filter((e) => e.status === 'done').length;
  return { done, total: counted.length, percent: counted.length === 0 ? 100 : Math.floor((done / counted.length) * 100) };
}

export function nextExercise(course: Course): Exercise | null {
  validateCourse(course);
  return course.sections.flatMap((s) => s.exercises).find((e) => e.status === 'todo') ?? null;
}
