export type MarkerKind = 'meetup' | 'coworking' | 'school';

export interface MarkerTypeDefinition {
  label: string;
  icon: string;
  color: string;
  description: string;
}

export interface MarkerInput {
  id: string;
  kind: string;
  title: string;
  lat: number;
  lng: number;
}

export interface Bounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export const markerTypeDefinitions: Record<MarkerKind, MarkerTypeDefinition> = {
  meetup: {
    label: 'Meetup',
    icon: 'people',
    color: '#4c8dff',
    description: 'An offline meetup of course students. Free entry, registration in the course chat.',
  },
  coworking: {
    label: 'Coworking',
    icon: 'desk',
    color: '#5fd39b',
    description: 'A partner coworking space with a discount for students of the platform.',
  },
  school: {
    label: 'Partner school',
    icon: 'school',
    color: '#685cff',
    description: 'A school that runs group classes based on the platform courses.',
  },
};
