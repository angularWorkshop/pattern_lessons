import type { CardAction, Course, CourseCardViewModel, CourseLevel, StudentProgress } from './course';
import { formatDuration, formatPrice } from './format';

const levelLabels: Record<CourseLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const MAX_TAGS = 3;

export function toCourseCardViewModel(course: Course, progress?: StudentProgress): CourseCardViewModel {
  const total = course.lessons.length;
  const done = progress
    ? course.lessons.filter((lesson) => progress.completedLessonIds.includes(lesson.id)).length
    : 0;
  const minutes = course.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0);
  const hidden = course.tags.length - MAX_TAGS;

  let action: CardAction = 'Start';
  if (total > 0 && done === total) action = 'Review';
  else if (done > 0) action = 'Continue';

  return {
    id: course.id,
    title: course.title,
    levelLabel: levelLabels[course.level],
    price: formatPrice(course.priceCents, course.currency),
    duration: formatDuration(minutes),
    lessonCount: total === 1 ? '1 lesson' : `${total} lessons`,
    tags: hidden > 0 ? [...course.tags.slice(0, MAX_TAGS), `+${hidden}`] : [...course.tags],
    progress:
      done > 0
        ? { percent: Math.round((done / total) * 100), label: `${done} of ${total} lessons` }
        : null,
    action,
  };
}
