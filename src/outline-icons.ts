import type { IconStylePool } from './icon-style-pool';
import { statusIcons, type IconStyle, type OutlineExercise } from './icons';

export interface OutlineIcon {
  exerciseId: string;
  row: number;
  style: IconStyle;
}

export function outlineIcons(exercises: OutlineExercise[], pool: IconStylePool): OutlineIcon[] {
  return exercises.map((exercise, row) => ({
    exerciseId: exercise.id,
    row,
    style: pool.get(statusIcons[exercise.status]),
  }));
}
