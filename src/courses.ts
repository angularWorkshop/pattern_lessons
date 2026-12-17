export interface CourseSummary {
  id: string;
  title: string;
}

// Percent of completed lessons by course id. A missing course means 0.
export type ProgressByCourse = Record<string, number>;

export interface CourseRepository {
  list(): Promise<CourseSummary[]>;
  progressFor(userId: string): Promise<ProgressByCourse>;
}

// Everything the course list needs to be shown. No repository, no promises.
export interface CourseListProps {
  courses: CourseSummary[];
  progressByCourse: ProgressByCourse;
  query: string;
  failed: boolean;
}

export interface CourseListItem {
  id: string;
  title: string;
  progressLabel: string;
}

export interface CourseListViewModel {
  title: string;
  items: CourseListItem[];
  // A message instead of the list, or null when there are items to show.
  empty: string | null;
}
