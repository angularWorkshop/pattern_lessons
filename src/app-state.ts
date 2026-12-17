import type { NormalizedCourse } from './entities';

// The state of the lesson page: the normalized course from T37/E01, the progress of the student
// and the exercise open on the screen.
export interface AppState {
  course: NormalizedCourse;
  completedIds: string[];
  activeExerciseId: string | null;
}

export interface CourseProgress {
  completed: number;
  total: number;
  percent: number;
}

export interface OutlineExercise {
  id: string;
  title: string;
  done: boolean;
  active: boolean;
}

export interface OutlineTopic {
  id: string;
  title: string;
  completed: number;
  total: number;
  exercises: OutlineExercise[];
}

export interface OutlineSection {
  id: string;
  title: string;
  topics: OutlineTopic[];
}
