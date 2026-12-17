import { createCompleteExercise, type CompleteExercise } from './complete-exercise';
import { createGetCourseOutline, type GetCourseOutline } from './course-outline';
import type { RuntimePorts } from './ports';
import { createStartLesson, type StartLesson } from './start-lesson';

export interface CourseRuntime {
  startLesson: StartLesson;
  completeExercise: CompleteExercise;
  getCourseOutline: GetCourseOutline;
}

export function createCourseRuntime(ports: RuntimePorts): CourseRuntime {
  return {
    startLesson: createStartLesson(ports),
    completeExercise: createCompleteExercise(ports),
    getCourseOutline: createGetCourseOutline(ports),
  };
}
