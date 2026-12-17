export type ActivityKind = 'lesson-started' | 'exercise-completed' | 'comment-posted';

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  userId: string;
  at: string;
}

export interface ActivityPage {
  events: ActivityEvent[];
  // null on the last page.
  nextCursor: string | null;
}

export interface ActivityQuery {
  courseId: string;
  // null asks for the first page.
  cursor: string | null;
  limit: number;
}

export interface ActivityApi {
  fetchPage(query: ActivityQuery): Promise<ActivityPage>;
}

export const DEFAULT_PAGE_SIZE = 50;
