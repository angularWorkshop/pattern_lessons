import type { AppConfig } from './config.js';
import type { CatalogService } from './services/catalog.js';
import type { EnrollmentService } from './services/enrollment.js';

export interface App {
  catalog: CatalogService;
  enrollment: EnrollmentService;
}

// TODO: the one place where the app's real dependencies are created and connected to the services.
// Adapters given in config.adapters replace the real ones.
export function createApp(config: AppConfig): App {
  throw new Error('Not implemented: createApp');
}
