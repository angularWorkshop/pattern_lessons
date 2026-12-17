import { actions } from './actions';
import type { DashboardApi, DashboardStore } from './api';

export interface LoaderOptions {
  attempts?: number;
  delayMs?: number;
}

export interface DashboardLoader {
  load(): Promise<void>;
  cancel(): void;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done, { once: true });
    function done() {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    }
  });
}

export function createDashboardLoader(
  store: DashboardStore,
  api: DashboardApi,
  { attempts = 3, delayMs = 1000 }: LoaderOptions = {},
): DashboardLoader {
  let current: AbortController | null = null;

  async function load(): Promise<void> {
    current?.abort();
    const controller = new AbortController();
    current = controller;
    const { signal } = controller;
    store.dispatch(actions.loadStarted());

    let lastError: unknown;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      if (attempt > 1) {
        await wait(delayMs * 2 ** (attempt - 2), signal);
        if (signal.aborted) return;
      }
      try {
        const courses = await api.fetchCourses(signal);
        if (signal.aborted) return;
        store.dispatch(actions.coursesLoaded(courses));
        return;
      } catch (error) {
        if (signal.aborted) return;
        lastError = error;
      }
    }
    store.dispatch(actions.loadFailed(lastError instanceof Error ? lastError.message : String(lastError)));
  }

  return {
    load,
    cancel() {
      current?.abort();
      current = null;
    },
  };
}
