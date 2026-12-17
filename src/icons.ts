export type IconGlyph = 'check' | 'lock' | 'play' | 'circle';

export interface IconStyleSpec {
  glyph: IconGlyph;
  color: string;
  size: number;
  strokeWidth?: number;
}

export interface IconStyle {
  readonly glyph: IconGlyph;
  readonly color: string;
  readonly size: number;
  readonly strokeWidth: number;
}

export type ExerciseStatus = 'done' | 'current' | 'todo' | 'locked';

export interface OutlineExercise {
  id: string;
  status: ExerciseStatus;
}

export const statusIcons: Record<ExerciseStatus, IconStyleSpec> = {
  done: { glyph: 'check', color: '#5FD39B', size: 16 },
  current: { glyph: 'play', color: '#4C8DFF', size: 16, strokeWidth: 2.5 },
  todo: { glyph: 'circle', color: '#d3e1ff', size: 16 },
  locked: { glyph: 'lock', color: '#d3e1ff', size: 16, strokeWidth: 1.5 },
};
