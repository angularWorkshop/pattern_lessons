export type ExerciseStatus = 'todo' | 'in-progress' | 'done';

export interface Exercise {
  id: string;
  title: string;
  status: ExerciseStatus;
  attempts: number;
}

export type ListFilter = 'all' | 'todo' | 'done';

export interface ExerciseListState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  exercises: Exercise[];
  selectedId: string | null;
  filter: ListFilter;
  error: string | null;
}

export type ExerciseListAction =
  | { type: 'load/started' }
  | { type: 'load/succeeded'; exercises: Exercise[] }
  | { type: 'load/failed'; error: string }
  | { type: 'exercise/selected'; id: string }
  | { type: 'exercise/attempted'; id: string; passed: boolean }
  | { type: 'filter/changed'; filter: ListFilter };

export type Reducer<S, A> = (state: S, action: A) => S;
