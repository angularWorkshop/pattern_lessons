import type { ProgressTracker, Registry, Services } from './services.js';

export interface App {
  registry: Registry<Services>;
  progress: ProgressTracker;
}

// TODO: the real services of the app.
export function createDefaultServices(): Services {
  throw new Error('Not implemented: createDefaultServices');
}

// TODO: the one place where the app is put together: services go into a registry, the tracker gets the registry.
export function createApp(services?: Services): App {
  throw new Error(`Not implemented: createApp (${services ? 'given' : 'default'} services)`);
}
