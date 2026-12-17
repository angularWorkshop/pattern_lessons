import type { CourseRuntime } from '../../src/application/course-runtime';
import type { CompleteExercise } from '../../src/application/complete-exercise';
import type { GetCourseOutline } from '../../src/application/course-outline';
import type { StartLesson } from '../../src/application/start-lesson';

export function stubRuntime(title: string) {
  const progress = { userId: 'u1', courseId: 'patterns', startedLessons: {}, completedExercises: [title] };
  const startLesson = vi.fn<StartLesson>(async () => progress);
  const completeExercise = vi.fn<CompleteExercise>(async () => progress);
  const getCourseOutline = vi.fn<GetCourseOutline>(async () => ({
    courseId: 'patterns',
    title,
    lessons: [],
    percent: 0,
  }));
  const runtime: CourseRuntime = { startLesson, completeExercise, getCourseOutline };
  return { runtime, startLesson, completeExercise, getCourseOutline };
}
