import { createProgressTracker } from './progress.js';
import { createRegistry } from './registry.js';
import type { ProgressTracker, Registry, Services } from './services.js';
import { consoleLogger, httpProgressApi, systemClock } from './singletons.js';

export interface App {
  registry: Registry<Services>;
  progress: ProgressTracker;
}

export function createDefaultServices(): Services {
  return { logger: consoleLogger, api: httpProgressApi, clock: systemClock };
}

export function createApp(services: Services = createDefaultServices()): App {
  const registry = createRegistry<Services>();
  registry.register('logger', services.logger);
  registry.register('api', services.api);
  registry.register('clock', services.clock);
  return { registry, progress: createProgressTracker(registry) };
}
