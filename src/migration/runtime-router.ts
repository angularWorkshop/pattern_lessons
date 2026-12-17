import type { CourseRuntime } from '../application/course-runtime';
import type { MigrationStep } from './plan';

export interface RuntimeRouterOptions {
  legacy: CourseRuntime;
  next: CourseRuntime;
  plan: MigrationStep[];
}

// TODO: one runtime for the callers: each scenario goes to the new or the old runtime by the plan.
// A broken plan should fail right away, not on the first call.
export function createRuntime(options: RuntimeRouterOptions): CourseRuntime {
  throw new Error('Not implemented: createRuntime');
}
