import type { IconStyle, IconStyleSpec } from './icons';

export interface IconStylePool {
  get(spec: IconStyleSpec): IconStyle;
  size(): number;
}

// TODO: give out one shared, unchangeable style object for every distinct description.
export function createIconStylePool(): IconStylePool {
  throw new Error('Not implemented: createIconStylePool');
}
