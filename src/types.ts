export interface CourseProgress {
  id: string;
  title: string;
  totalExercises: number;
  completedExercises: number;
  lastActivityAt: string;
  pinned: boolean;
}

export type Filter = 'all' | 'in-progress' | 'completed';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface DashboardState {
  status: LoadStatus;
  error: string | null;
  courses: Record<string, CourseProgress>;
  order: string[];
  filter: Filter;
}

export type DashboardAction =
  | { type: 'loadStarted' }
  | { type: 'coursesLoaded'; courses: CourseProgress[] }
  | { type: 'loadFailed'; error: string }
  | { type: 'exerciseCompleted'; courseId: string; at: string }
  | { type: 'exerciseReverted'; courseId: string; lastActivityAt: string }
  | { type: 'coursePinned'; courseId: string; pinned: boolean }
  | { type: 'filterChanged'; filter: Filter };

export interface CourseCardView {
  id: string;
  title: string;
  percent: number;
  progress: string;
  badge: 'Not started' | 'In progress' | 'Completed';
  pinned: boolean;
}

export interface FilterView {
  value: Filter;
  label: string;
  count: number;
  active: boolean;
}

export interface DashboardView {
  status: 'loading' | 'error' | 'empty' | 'ready';
  message: string | null;
  summary: string;
  filters: FilterView[];
  cards: CourseCardView[];
}
