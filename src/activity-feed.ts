import { DEFAULT_PAGE_SIZE, type ActivityApi, type ActivityEvent, type ActivityPage } from './activity.js';

export async function* activityPages(
  api: ActivityApi,
  courseId: string,
  pageSize: number = DEFAULT_PAGE_SIZE,
): AsyncGenerator<ActivityPage, void, undefined> {
  const seen = new Set<string>();
  let cursor: string | null = null;
  do {
    const page: ActivityPage = await api.fetchPage({ courseId, cursor, limit: pageSize });
    yield page;
    cursor = page.nextCursor;
    if (cursor !== null) {
      if (seen.has(cursor)) throw new Error(`Cursor repeated: ${cursor}`);
      seen.add(cursor);
    }
  } while (cursor !== null);
}

export function activityEvents(
  api: ActivityApi,
  courseId: string,
  pageSize: number = DEFAULT_PAGE_SIZE,
): AsyncIterable<ActivityEvent> {
  return {
    async *[Symbol.asyncIterator]() {
      for await (const page of activityPages(api, courseId, pageSize)) {
        yield* page.events;
      }
    },
  };
}
