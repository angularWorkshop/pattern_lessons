import type { CourseProgress } from '../domain/course-progress';

export interface ProgressStore {
  load(studentId: string, courseId: string): Promise<CourseProgress>;
  save(progress: CourseProgress): Promise<void>;
}

export interface CertificateIssuer {
  issue(studentId: string, courseId: string, completedAt: string): Promise<string>;
}

export interface Clock {
  now(): Date;
}

export interface CompletionInput {
  studentId: string;
  courseId: string;
  exerciseId: string;
  score: number;
}

export type CompletionResult =
  | { status: 'failed'; score: number; passingScore: number }
  | { status: 'already-completed' }
  | { status: 'exercise-completed'; completed: number; total: number }
  | { status: 'course-completed'; certificateId: string };

export type CompleteExercise = (input: CompletionInput) => Promise<CompletionResult>;
