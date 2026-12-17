import type { DigestInput } from '../digest';

export type Format = (input: DigestInput) => string;

export interface DigestRoute {
  name: string;
  matches: (input: DigestInput) => boolean;
  format: Format;
}

export interface DigestRouter {
  format: Format;
  /** The name of the route that would format this input, or 'legacy'. */
  routeFor: (input: DigestInput) => string;
}

// TODO: send each input to the first route that matches it, everything else to legacy.
export function createDigestRouter(routes: DigestRoute[], legacy: Format): DigestRouter {
  const notImplemented = (): never => {
    throw new Error(`Not implemented: createDigestRouter (${routes.length}, ${typeof legacy})`);
  };
  return { format: notImplemented, routeFor: notImplemented };
}
