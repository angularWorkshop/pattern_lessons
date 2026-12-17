import type { AppConfig } from './config.js';
import { createConsoleLogger, createFetchHttpClient, systemClock } from './infrastructure.js';
import { createCatalogService, type CatalogService } from './services/catalog.js';
import { createEnrollmentService, type EnrollmentService } from './services/enrollment.js';

export interface App {
  catalog: CatalogService;
  enrollment: EnrollmentService;
}

export function createApp(config: AppConfig): App {
  const http = config.adapters?.http ?? createFetchHttpClient(config.apiUrl);
  const clock = config.adapters?.clock ?? systemClock;
  const logger = config.adapters?.logger ?? createConsoleLogger(config.logPrefix);

  const catalog = createCatalogService({ http, logger });
  const enrollment = createEnrollmentService({ http, clock, catalog });
  return { catalog, enrollment };
}
