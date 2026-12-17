import type { CourseProgress } from '../domain/course';
import type { RuntimePorts } from './ports';

export interface CompleteExerciseInput {
  userId: string;
  courseId: string;
  exerciseId: string;
}

export type CompleteExercise = (input: CompleteExerciseInput) => Promise<CourseProgress>;

// TODO: record a completed exercise in the student's progress.
export function createCompleteExercise(ports: RuntimePorts): CompleteExercise {
  return async (input) => {
    throw new Error('Not implemented: completeExercise');
  };
}
