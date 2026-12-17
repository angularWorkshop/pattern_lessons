import type { DashboardApi, DashboardStore } from './api';

export interface ProgressSync {
  complete(courseId: string, at: string): Promise<boolean>;
  undo(): Promise<boolean>;
  canUndo(): boolean;
}

// TODO: show a completed exercise at once, then tell the server.
// If the server fails, take back exactly that change. Undo works the same way in reverse.
export function createProgressSync(store: DashboardStore, api: DashboardApi): ProgressSync {
  throw new Error(`Not implemented: createProgressSync (${typeof store}, ${typeof api})`);
}
