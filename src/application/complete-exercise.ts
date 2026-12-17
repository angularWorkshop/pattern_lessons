import { emptyProgress, findLessonOfExercise, type CourseProgress } from '../domain/course';
import type { RuntimePorts } from './ports';

export interface CompleteExerciseInput {
  userId: string;
  courseId: string;
  exerciseId: string;
}

export type CompleteExercise = (input: CompleteExerciseInput) => Promise<CourseProgress>;

export function createCompleteExercise({ catalog, progress }: RuntimePorts): CompleteExercise {
  return async ({ userId, courseId, exerciseId }) => {
    const course = await catalog.getCourse(courseId);
    if (!course) throw new Error(`Course not found: ${courseId}`);
    const lesson = findLessonOfExercise(course, exerciseId);
    if (!lesson) throw new Error(`Exercise not found: ${exerciseId}`);
    const current = (await progress.load(userId, courseId)) ?? emptyProgress(userId, courseId);
    if (!(lesson.id in current.startedLessons)) {
      throw new Error(`Lesson is not started: ${lesson.id}`);
    }
    if (current.completedExercises.includes(exerciseId)) return current;
    const next: CourseProgress = {
      ...current,
      completedExercises: [...current.completedExercises, exerciseId],
    };
    await progress.save(next);
    return next;
  };
}
