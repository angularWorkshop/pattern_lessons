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

export function createMarkerTypes(definitions: Record<string, MarkerTypeDefinition>): MarkerTypes {
  const created = new Map<string, MarkerType>();

  return {
    get(kind) {
      const existing = created.get(kind);
      if (existing !== undefined) return existing;

      const definition = definitions[kind];
      if (definition === undefined) throw new Error(`Unknown marker type: ${kind}`);

      const type = Object.freeze({ kind, ...definition });
      created.set(kind, type);
      return type;
    },
    count() {
      return created.size;
    },
  };
}
