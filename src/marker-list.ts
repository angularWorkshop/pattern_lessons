import type { Bounds, MarkerInput } from './map-data';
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

export function createMarkerList(types: MarkerTypes): MarkerList {
  const markers = new Map<string, Marker>();

  return {
    add(input) {
      if (markers.has(input.id)) throw new Error(`Marker already exists: ${input.id}`);
      const marker: Marker = {
        id: input.id,
        title: input.title,
        lat: input.lat,
        lng: input.lng,
        type: types.get(input.kind),
      };
      markers.set(marker.id, marker);
      return marker;
    },
    move(id, lat, lng) {
      const marker = markers.get(id);
      if (marker === undefined) throw new Error(`Unknown marker: ${id}`);
      marker.lat = lat;
      marker.lng = lng;
    },
    remove(id) {
      return markers.delete(id);
    },
    inBounds(bounds) {
      return [...markers.values()].filter(
        (m) => m.lat >= bounds.south && m.lat <= bounds.north && m.lng >= bounds.west && m.lng <= bounds.east,
      );
    },
    legend() {
      const entries = new Map<MarkerType, LegendEntry>();
      for (const { type } of markers.values()) {
        const entry = entries.get(type);
        if (entry) entry.count += 1;
        else entries.set(type, { label: type.label, icon: type.icon, color: type.color, count: 1 });
      }
      return [...entries.values()];
    },
  };
}
