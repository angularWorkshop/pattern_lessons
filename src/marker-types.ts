import type { MarkerTypeDefinition } from './map-data';

export interface MarkerType {
  readonly kind: string;
  readonly label: string;
  readonly icon: string;
  readonly color: string;
  readonly description: string;
}

export interface MarkerTypes {
  get(kind: string): MarkerType;
  count(): number;
}

// TODO: one shared, unchangeable type object per kind, created when it is first needed.
export function createMarkerTypes(definitions: Record<string, MarkerTypeDefinition>): MarkerTypes {
  throw new Error('Not implemented: createMarkerTypes');
}
