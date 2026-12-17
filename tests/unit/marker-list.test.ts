import { beforeEach, describe, expect, it } from 'vitest';
import { markerTypeDefinitions } from '../../src/map-data';
import { createMarkerList, type MarkerList } from '../../src/marker-list';
import { createMarkerTypes, type MarkerTypes } from '../../src/marker-types';

let types: MarkerTypes;
let list: MarkerList;

beforeEach(() => {
  types = createMarkerTypes(markerTypeDefinitions);
  list = createMarkerList(types);
});

describe('createMarkerList', () => {
  it('a marker keeps its own data and a reference to the shared type', () => {
    const marker = list.add({ id: 'm1', kind: 'meetup', title: 'Patterns meetup', lat: 52.37, lng: 4.89 });

    expect(Object.keys(marker).sort()).toEqual(['id', 'lat', 'lng', 'title', 'type']);
    expect(marker).toMatchObject({ id: 'm1', title: 'Patterns meetup', lat: 52.37, lng: 4.89 });
    expect(marker.type).toBe(types.get('meetup'));
  });

  it('a thousand markers of three kinds share three type objects', () => {
    const kinds = ['meetup', 'coworking', 'school'];
    const markers = Array.from({ length: 1000 }, (_, i) =>
      list.add({ id: `m${i}`, kind: kinds[i % 3] ?? 'meetup', title: `Place ${i}`, lat: i / 100, lng: i / 50 }),
    );

    expect(types.count()).toBe(3);
    expect(markers[3]?.type).toBe(markers[0]?.type);
    expect(markers[998]?.type).toBe(markers[2]?.type);
    expect(markers[1]?.type).not.toBe(markers[0]?.type);
  });

  it('moving a marker changes only its coordinates', () => {
    const first = list.add({ id: 'm1', kind: 'coworking', title: 'Desk A', lat: 1, lng: 1 });
    const second = list.add({ id: 'm2', kind: 'coworking', title: 'Desk B', lat: 2, lng: 2 });

    list.move('m1', 10, 20);

    expect(first).toMatchObject({ lat: 10, lng: 20 });
    expect(second).toMatchObject({ lat: 2, lng: 2 });
    expect(first.type).toBe(second.type);
    expect(first.type).toEqual({ kind: 'coworking', ...markerTypeDefinitions.coworking });
  });

  it('rejects an unknown marker, a repeated id and an unknown kind', () => {
    list.add({ id: 'm1', kind: 'school', title: 'School', lat: 0, lng: 0 });

    expect(() => list.move('m9', 1, 1)).toThrow('Unknown marker: m9');
    expect(() => list.add({ id: 'm1', kind: 'meetup', title: 'Again', lat: 0, lng: 0 })).toThrow(
      'Marker already exists: m1',
    );
    expect(() => list.add({ id: 'm2', kind: 'cinema', title: 'Cinema', lat: 0, lng: 0 })).toThrow(
      'Unknown marker type: cinema',
    );
    expect(list.inBounds({ south: -90, west: -180, north: 90, east: 180 }).map((m) => m.id)).toEqual(['m1']);
  });

  it('finds markers inside the bounds, edges included, in the order they were added', () => {
    list.add({ id: 'a', kind: 'meetup', title: 'A', lat: 50, lng: 10 });
    list.add({ id: 'b', kind: 'school', title: 'B', lat: 55, lng: 30 });
    list.add({ id: 'c', kind: 'meetup', title: 'C', lat: 52, lng: 20 });
    list.add({ id: 'd', kind: 'coworking', title: 'D', lat: 60, lng: 20 });

    expect(list.inBounds({ south: 50, west: 10, north: 55, east: 30 }).map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });

  it('a removed marker is gone, and removing it again returns false', () => {
    list.add({ id: 'a', kind: 'meetup', title: 'A', lat: 1, lng: 1 });

    expect(list.remove('a')).toBe(true);
    expect(list.remove('a')).toBe(false);
    expect(list.inBounds({ south: 0, west: 0, north: 2, east: 2 })).toEqual([]);
  });

  it('the legend counts markers per type in order of first appearance', () => {
    list.add({ id: 'a', kind: 'school', title: 'A', lat: 1, lng: 1 });
    list.add({ id: 'b', kind: 'meetup', title: 'B', lat: 1, lng: 1 });
    list.add({ id: 'c', kind: 'school', title: 'C', lat: 1, lng: 1 });

    expect(list.legend()).toEqual([
      { label: 'Partner school', icon: 'school', color: '#685cff', count: 2 },
      { label: 'Meetup', icon: 'people', color: '#4c8dff', count: 1 },
    ]);

    list.remove('b');
    expect(list.legend().map((entry) => entry.label)).toEqual(['Partner school']);
  });

  it('two lists on one set of types share the type objects', () => {
    const other = createMarkerList(types);

    const here = list.add({ id: 'a', kind: 'meetup', title: 'A', lat: 1, lng: 1 });
    const there = other.add({ id: 'a', kind: 'meetup', title: 'A', lat: 1, lng: 1 });

    expect(there).not.toBe(here);
    expect(there.type).toBe(here.type);
    expect(types.count()).toBe(1);
  });
});
