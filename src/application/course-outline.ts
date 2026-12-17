import { emptyProgress, lessonStatus, type LessonStatus } from '../domain/course';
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

export function createGetCourseOutline({ catalog, progress }: RuntimePorts): GetCourseOutline {
  return async ({ userId, courseId }) => {
    const course = await catalog.getCourse(courseId);
    if (!course) throw new Error(`Course not found: ${courseId}`);
    const current = (await progress.load(userId, courseId)) ?? emptyProgress(userId, courseId);
    const lessons = course.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      status: lessonStatus(lesson, current),
      done: lesson.exerciseIds.filter((id) => current.completedExercises.includes(id)).length,
      total: lesson.exerciseIds.length,
    }));
    const total = lessons.reduce((sum, lesson) => sum + lesson.total, 0);
    const done = lessons.reduce((sum, lesson) => sum + lesson.done, 0);
    return {
      courseId: course.id,
      title: course.title,
      lessons,
      percent: total === 0 ? 0 : Math.round((done / total) * 100),
    };
  };
}
