import type { Adapters } from './infrastructure.js';

export interface AppConfig {
  apiUrl: string;
  logPrefix: string;
  // Tests replace real adapters here. The app passes nothing.
  adapters?: Partial<Adapters>;
}

export function readConfig(env: Record<string, string | undefined>): AppConfig {
  const apiUrl = env.API_URL?.trim();
  if (!apiUrl) throw new Error('API_URL is not set');
  return { apiUrl: apiUrl.replace(/\/+$/, ''), logPrefix: env.LOG_PREFIX ?? '[edutec]' };
}
