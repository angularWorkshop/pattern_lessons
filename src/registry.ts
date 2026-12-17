import type { Registry } from './services.js';

// TODO: a registry of services by key. Every registry keeps its own services.
export function createRegistry<S>(): Registry<S> {
  return {
    register(key) {
      throw new Error(`Not implemented: register "${String(key)}"`);
    },
    get(key) {
      throw new Error(`Not implemented: get "${String(key)}"`);
    },
  };
}
