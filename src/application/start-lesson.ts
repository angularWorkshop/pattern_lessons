import { canStartLesson, emptyProgress, type CourseProgress } from '../domain/course';
import type { RuntimePorts } from './ports';

export interface StartLessonInput {
  userId: string;
  courseId: string;
  lessonId: string;
}

export type StartLesson = (input: StartLessonInput) => Promise<CourseProgress>;

export function createStartLesson({ catalog, progress, clock }: RuntimePorts): StartLesson {
  return async ({ userId, courseId, lessonId }) => {
    const course = await catalog.getCourse(courseId);
    if (!course) throw new Error(`Course not found: ${courseId}`);
    if (!course.lessons.some((lesson) => lesson.id === lessonId)) {
      throw new Error(`Lesson not found: ${lessonId}`);
    }
    const current = (await progress.load(userId, courseId)) ?? emptyProgress(userId, courseId);
    if (lessonId in current.startedLessons) return current;
    if (!canStartLesson(course, lessonId, current)) {
      throw new Error(`Lesson is locked: ${lessonId}`);
    }
    const next: CourseProgress = {
      ...current,
      startedLessons: { ...current.startedLessons, [lessonId]: clock.now().toISOString() },
    };
    await progress.save(next);
    return next;
  };
}
