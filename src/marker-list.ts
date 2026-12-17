import { markerTypeDefinitions, type Bounds, type MarkerInput, type MarkerKind } from './map-data';
import type { MarkerType, MarkerTypes } from './marker-types';

export interface Marker {
  readonly id: string;
  readonly title: string;
  lat: number;
  lng: number;
  readonly type: MarkerType;
}

export interface LegendEntry {
  label: string;
  icon: string;
  color: string;
  count: number;
}

export interface MarkerList {
  add(input: MarkerInput): Marker;
  move(id: string, lat: number, lng: number): void;
  remove(id: string): boolean;
  inBounds(bounds: Bounds): Marker[];
  legend(): LegendEntry[];
}

// TODO: today every marker carries its own copy of the type data, and the list ignores `types`.
// Make markers of one kind share one type object, without changing what the list does.
export function createMarkerList(types: MarkerTypes): MarkerList {
  const markers: Marker[] = [];

  return {
    add(input) {
      if (markers.some((m) => m.id === input.id)) throw new Error(`Marker already exists: ${input.id}`);
      const definition = markerTypeDefinitions[input.kind as MarkerKind];
      if (definition === undefined) throw new Error(`Unknown marker type: ${input.kind}`);
      const marker: Marker = {
        id: input.id,
        title: input.title,
        lat: input.lat,
        lng: input.lng,
        type: { kind: input.kind, ...definition },
      };
      markers.push(marker);
      return marker;
    },
    move(id, lat, lng) {
      const marker = markers.find((m) => m.id === id);
      if (marker === undefined) throw new Error(`Unknown marker: ${id}`);
      marker.lat = lat;
      marker.lng = lng;
    },
    remove(id) {
      const index = markers.findIndex((m) => m.id === id);
      if (index === -1) return false;
      markers.splice(index, 1);
      return true;
    },
    inBounds(bounds) {
      return markers.filter(
        (m) => m.lat >= bounds.south && m.lat <= bounds.north && m.lng >= bounds.west && m.lng <= bounds.east,
      );
    },
    legend() {
      const entries: LegendEntry[] = [];
      for (const { type } of markers) {
        const entry = entries.find((e) => e.label === type.label);
        if (entry) entry.count += 1;
        else entries.push({ label: type.label, icon: type.icon, color: type.color, count: 1 });
      }
      return entries;
    },
  };
}
