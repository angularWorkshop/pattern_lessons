import type { DigestInput } from '../digest';

export type Format = (input: DigestInput) => string;

export interface DigestRoute {
  name: string;
  matches: (input: DigestInput) => boolean;
  format: Format;
}

export interface DigestRouter {
  format: Format;
  routeFor: (input: DigestInput) => string;
}

export function createDigestRouter(routes: DigestRoute[], legacy: Format): DigestRouter {
  const find = (input: DigestInput) => routes.find((route) => route.matches(input));
  return {
    format: (input) => (find(input)?.format ?? legacy)(input),
    routeFor: (input) => find(input)?.name ?? 'legacy',
  };
}
