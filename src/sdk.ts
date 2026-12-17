import { createCourseSource } from './course-source';
import { createRenderer } from './renderers';
import { UNAVAILABLE, type WidgetSdk, type WidgetSdkDeps, type WidgetSdkOptions } from './sdk-types';
import { withEvents } from './with-events';

export function createWidgetSdk(options: WidgetSdkOptions, deps: WidgetSdkDeps): WidgetSdk {
  const plain = createCourseSource({ api: options.api, baseUrl: options.baseUrl }, deps.http);
  const source = options.onEvent ? withEvents(plain, options.onEvent, deps.now) : plain;
  let render = createRenderer(options.layout ?? 'compact');

  return {
    async render(courseId) {
      try {
        return render(await source.load(courseId));
      } catch {
        return [UNAVAILABLE];
      }
    },
    setLayout(layout) {
      render = createRenderer(layout);
    },
  };
}
