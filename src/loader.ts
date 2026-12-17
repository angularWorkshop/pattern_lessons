import type { DashboardApi, DashboardStore } from './api';

export interface LoaderOptions {
  attempts?: number;
  delayMs?: number;
}

export interface DashboardLoader {
  load(): Promise<void>;
  cancel(): void;
}

// TODO: load courses into the store. Retry failed requests with a growing pause,
// let a new load or cancel() stop the old one, and never report a stopped load.
export function createDashboardLoader(
  store: DashboardStore,
  api: DashboardApi,
  { attempts = 3, delayMs = 1000 }: LoaderOptions = {},
): DashboardLoader {
  throw new Error(`Not implemented: createDashboardLoader (${attempts}, ${delayMs}, ${typeof store}, ${typeof api})`);
}
