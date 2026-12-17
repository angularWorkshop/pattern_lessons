import type { Adapters } from './infrastructure.js';

export interface AppConfig {
  apiUrl: string;
  logPrefix: string;
  // Tests replace real adapters here. The app passes nothing.
  adapters?: Partial<Adapters>;
}

// TODO: build the config from environment variables (API_URL, LOG_PREFIX).
export function readConfig(env: Record<string, string | undefined>): AppConfig {
  throw new Error('Not implemented: readConfig');
}
