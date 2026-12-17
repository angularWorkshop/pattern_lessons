import { createCourseRuntime, type CourseRuntime } from './application/course-runtime';
import type { Clock, ProgressStore } from './application/ports';
import type { FetchFn } from './infrastructure/http';
import { createRestCourseCatalog } from './infrastructure/rest-course-catalog';
import { migrationPlan } from './migration/plan';
import { createRuntime } from './migration/runtime-router';
import { toOutlineView, type OutlineView } from './ui/outline-view';

export interface AppDeps {
  fetchFn: FetchFn;
  apiUrl: string;
  progress: ProgressStore;
  clock: Clock;
  legacy: CourseRuntime;
}

export interface App {
  runtime: CourseRuntime;
  showOutline(userId: string, courseId: string): Promise<OutlineView>;
}

export function createApp({ fetchFn, apiUrl, progress, clock, legacy }: AppDeps): App {
  const catalog = createRestCourseCatalog(fetchFn, apiUrl);
  const next = createCourseRuntime({ catalog, progress, clock });
  const runtime = createRuntime({ legacy, next, plan: migrationPlan });
  return {
    runtime,
    async showOutline(userId, courseId) {
      return toOutlineView(await runtime.getCourseOutline({ userId, courseId }));
    },
  };
}
