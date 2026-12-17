import type { IconStylePool } from './icon-style-pool';
import { statusIcons, type IconStyle, type OutlineExercise } from './icons';

export interface OutlineIcon {
  exerciseId: string;
  row: number;
  style: IconStyle;
}

// TODO: an icon for every exercise of the outline, with styles taken from the pool.
export function outlineIcons(exercises: OutlineExercise[], pool: IconStylePool): OutlineIcon[] {
  throw new Error('Not implemented: outlineIcons');
}
