export interface Progress {
  done: number;
  total: number;
}

export interface ExerciseRef {
  id: string;
  title: string;
}

export interface CourseNode {
  readonly title: string;
  progress(done: ReadonlySet<string>): Progress;
  firstUnfinished(done: ReadonlySet<string>): ExerciseRef | null;
  outline(done: ReadonlySet<string>, depth: number): string[];
}

export function indent(depth: number): string {
  return '  '.repeat(depth);
}
