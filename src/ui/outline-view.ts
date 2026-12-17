import type { CourseOutline } from '../application/course-outline';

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

// TODO: turn the course outline into what the outline screen shows.
export function toOutlineView(outline: CourseOutline): OutlineView {
  throw new Error('Not implemented: toOutlineView');
}
