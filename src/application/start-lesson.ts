import type { CourseProgress } from '../domain/course';
import type { RuntimePorts } from './ports';

export interface StartLessonInput {
  userId: string;
  courseId: string;
  lessonId: string;
}

export type StartLesson = (input: StartLessonInput) => Promise<CourseProgress>;

// TODO: start a lesson for a student. The rules of the course live in src/domain/course.ts.
export function createStartLesson(ports: RuntimePorts): StartLesson {
  return async (input) => {
    throw new Error('Not implemented: startLesson');
  };
}
