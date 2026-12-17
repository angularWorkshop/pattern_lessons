import type { LessonStatus } from '../domain/course';
import type { RuntimePorts } from './ports';

export interface OutlineLesson {
  id: string;
  title: string;
  status: LessonStatus;
  done: number;
  total: number;
}

export interface CourseOutline {
  courseId: string;
  title: string;
  lessons: OutlineLesson[];
  percent: number;
}

export interface CourseOutlineInput {
  userId: string;
  courseId: string;
}

export type GetCourseOutline = (input: CourseOutlineInput) => Promise<CourseOutline>;

// TODO: build the course outline for a student: every lesson with its status and counts.
export function createGetCourseOutline(ports: RuntimePorts): GetCourseOutline {
  return async (input) => {
    throw new Error('Not implemented: getCourseOutline');
  };
}
