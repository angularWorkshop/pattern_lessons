import { describe, expect, it } from 'vitest';
import { markerTypeDefinitions } from '../../src/map-data';
import { createMarkerTypes } from '../../src/marker-types';

describe('createMarkerTypes', () => {
  it('gives one frozen object per kind with the data of its definition', () => {
    const types = createMarkerTypes(markerTypeDefinitions);

    const meetup = types.get('meetup');

    expect(types.get('meetup')).toBe(meetup);
    expect(meetup).toEqual({ kind: 'meetup', ...markerTypeDefinitions.meetup });
    expect(Object.isFrozen(meetup)).toBe(true);
  });

  it('creates a type only when it is asked for', () => {
    const types = createMarkerTypes(markerTypeDefinitions);

    expect(types.count()).toBe(0);
    types.get('meetup');
    types.get('meetup');
    expect(types.count()).toBe(1);
    types.get('school');
    expect(types.count()).toBe(2);
  });

  it('throws for a kind without a definition and remembers nothing', () => {
    const types = createMarkerTypes(markerTypeDefinitions);

    expect(() => types.get('cinema')).toThrow('Unknown marker type: cinema');
    expect(types.count()).toBe(0);
  });
});
