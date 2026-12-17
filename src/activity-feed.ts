import { DEFAULT_PAGE_SIZE, type ActivityApi, type ActivityEvent, type ActivityPage } from './activity.js';

// TODO: hand out the pages of the course activity one by one, from the first page to the last.
// Load a page only when the loop asks for it, and do not loop forever if the api repeats a cursor.
export async function* activityPages(
  api: ActivityApi,
  courseId: string,
  pageSize: number = DEFAULT_PAGE_SIZE,
): AsyncGenerator<ActivityPage, void, undefined> {
  throw new Error('Not implemented: activityPages');
}

// TODO: the same activity as single events. Every new loop over the result starts from the first page.
export function activityEvents(
  api: ActivityApi,
  courseId: string,
  pageSize: number = DEFAULT_PAGE_SIZE,
): AsyncIterable<ActivityEvent> {
  throw new Error('Not implemented: activityEvents');
}
