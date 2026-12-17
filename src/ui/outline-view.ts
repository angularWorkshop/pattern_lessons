import type { CourseOutline } from '../application/course-outline';
import type { LessonStatus } from '../domain/course';

export type OutlineItemState = 'done' | 'current' | 'todo';

export interface OutlineItem {
  id: string;
  label: string;
  badge: string;
  state: OutlineItemState;
}

export interface OutlineView {
  heading: string;
  items: OutlineItem[];
}

const STATES: Record<LessonStatus, OutlineItemState> = {
  completed: 'done',
  'in-progress': 'current',
  'not-started': 'todo',
};

export function toOutlineView(outline: CourseOutline): OutlineView {
  return {
    heading: `${outline.title}: ${outline.percent}%`,
    items: outline.lessons.map((lesson, index) => ({
      id: lesson.id,
      label: `${index + 1}. ${lesson.title}`,
      badge: `${lesson.done}/${lesson.total}`,
      state: STATES[lesson.status],
    })),
  };
}
