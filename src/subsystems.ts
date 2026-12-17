// Three platform subsystems the lesson page needs. Each has its own API; do not change them.

export interface OutlineExercise {
  id: string;
  title: string;
}

export interface CourseOutline {
  courseId: string;
  title: string;
  exercises: OutlineExercise[]; // in course order
}

export interface CatalogApi {
  getOutline(courseId: string): Promise<CourseOutline>;
}

export interface ProgressStore {
  loadCompleted(userId: string, courseId: string): Promise<string[]>;
  markCompleted(userId: string, courseId: string, exerciseId: string): Promise<void>;
}

export interface Achievements {
  // Returns the badges the user earned with this progress, often none.
  onProgress(userId: string, courseId: string, percent: number): Promise<string[]>;
}

export interface ProgressDeps {
  catalog: CatalogApi;
  store: ProgressStore;
  achievements: Achievements;
}

export interface ProgressSummary {
  courseId: string;
  title: string;
  completed: number;
  total: number;
  percent: number;
  nextExerciseId: string | null;
}

export interface CompletionResult {
  summary: ProgressSummary;
  badges: string[];
}

// What the lesson page uses. It knows nothing about the three subsystems.
export interface CourseProgress {
  load(courseId: string): Promise<ProgressSummary>;
  completeExercise(exerciseId: string): Promise<CompletionResult>;
  getSummary(): ProgressSummary;
}
