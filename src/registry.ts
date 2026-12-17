import type { Registry } from './services.js';

export function createRegistry<S>(): Registry<S> {
  const services = new Map<keyof S, S[keyof S]>();
  return {
    register(key, service) {
      if (services.has(key)) {
        throw new Error(`Service "${String(key)}" is already registered`);
      }
      services.set(key, service);
    },
    get<K extends keyof S>(key: K): S[K] {
      if (!services.has(key)) {
        throw new Error(`Service "${String(key)}" is not registered`);
      }
      return services.get(key) as S[K];
    },
  };
}
