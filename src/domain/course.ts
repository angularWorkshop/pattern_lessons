export interface Lesson {
  id: string;
  title: string;
  exerciseIds: string[];
}

export interface Course {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseProgress {
  userId: string;
  courseId: string;
  startedLessons: Readonly<Record<string, string>>;
  completedExercises: readonly string[];
}

export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export function emptyProgress(userId: string, courseId: string): CourseProgress {
  return { userId, courseId, startedLessons: {}, completedExercises: [] };
}

export function lessonStatus(lesson: Lesson, progress: CourseProgress): LessonStatus {
  if (!(lesson.id in progress.startedLessons)) return 'not-started';
  const done = lesson.exerciseIds.every((id) => progress.completedExercises.includes(id));
  return done ? 'completed' : 'in-progress';
}

export function canStartLesson(course: Course, lessonId: string, progress: CourseProgress): boolean {
  const index = course.lessons.findIndex((lesson) => lesson.id === lessonId);
  if (index <= 0) return index === 0;
  const previous = course.lessons[index - 1];
  return previous !== undefined && lessonStatus(previous, progress) === 'completed';
}

export function findLessonOfExercise(course: Course, exerciseId: string): Lesson | undefined {
  return course.lessons.find((lesson) => lesson.exerciseIds.includes(exerciseId));
}
