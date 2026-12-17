import type { ActivityApi, ActivityEvent, ActivityPage, ActivityQuery } from '../../src/activity.js';
import { activityEvents, activityPages } from '../../src/activity-feed.js';

const event = (id: string): ActivityEvent => ({ id, kind: 'exercise-completed', userId: 'u1', at: '2026-12-17T10:00:00Z' });

// Pages are keyed by the cursor that asks for them; null is the first page.
function fakeApi(pages: Record<string, ActivityPage>) {
  const fetchPage = vi.fn(async (query: ActivityQuery): Promise<ActivityPage> => {
    const page = pages[query.cursor ?? 'first'];
    if (!page) throw new Error(`No page for cursor ${query.cursor}`);
    return page;
  });
  const api: ActivityApi = { fetchPage };
  return { api, fetchPage };
}

const threePages = () =>
  fakeApi({
    first: { events: [event('a1'), event('a2')], nextCursor: 'c2' },
    c2: { events: [event('a3'), event('a4')], nextCursor: 'c3' },
    c3: { events: [event('a5')], nextCursor: null },
  });

async function ids(source: AsyncIterable<ActivityEvent>): Promise<string[]> {
  const result: string[] = [];
  for await (const item of source) result.push(item.id);
  return result;
}

describe('activityEvents', () => {
  it('yields the events of all pages in order, passing the cursor of the previous page', async () => {
    const { api, fetchPage } = threePages();

    expect(await ids(activityEvents(api, 'patterns', 2))).toEqual(['a1', 'a2', 'a3', 'a4', 'a5']);
    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(fetchPage).toHaveBeenNthCalledWith(1, { courseId: 'patterns', cursor: null, limit: 2 });
    expect(fetchPage).toHaveBeenNthCalledWith(2, { courseId: 'patterns', cursor: 'c2', limit: 2 });
    expect(fetchPage).toHaveBeenNthCalledWith(3, { courseId: 'patterns', cursor: 'c3', limit: 2 });
  });

  it('does not touch the api until the loop asks for the first event, then asks for 50 events per page', async () => {
    const { api, fetchPage } = threePages();

    const feed = activityEvents(api, 'patterns');
    expect(fetchPage).not.toHaveBeenCalled();
    await ids(feed);
    expect(fetchPage).toHaveBeenNthCalledWith(1, { courseId: 'patterns', cursor: null, limit: 50 });
  });

  it('loads the next page only when the loop needs an event from it', async () => {
    const { api, fetchPage } = threePages();
    const seen: string[] = [];

    for await (const item of activityEvents(api, 'patterns', 2)) {
      seen.push(item.id);
      expect(fetchPage).toHaveBeenCalledTimes(seen.length <= 2 ? 1 : 2);
      if (item.id === 'a3') break;
    }
    expect(seen).toEqual(['a1', 'a2', 'a3']);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it('skips empty pages and keeps going', async () => {
    const { api, fetchPage } = fakeApi({
      first: { events: [event('a1')], nextCursor: 'c2' },
      c2: { events: [], nextCursor: 'c3' },
      c3: { events: [event('a2')], nextCursor: null },
    });

    expect(await ids(activityEvents(api, 'patterns'))).toEqual(['a1', 'a2']);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });

  it('gives the events of loaded pages and then throws the error of the failed page', async () => {
    const { api } = fakeApi({
      first: { events: [event('a1'), event('a2')], nextCursor: 'broken' },
    });
    const seen: string[] = [];

    await expect(async () => {
      for await (const item of activityEvents(api, 'patterns')) seen.push(item.id);
    }).rejects.toThrow('No page for cursor broken');
    expect(seen).toEqual(['a1', 'a2']);
  });

  it('starts from the first page again on every new loop', async () => {
    const { api, fetchPage } = threePages();
    const feed = activityEvents(api, 'patterns');

    expect(await ids(feed)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5']);
    expect(await ids(feed)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5']);
    expect(fetchPage).toHaveBeenCalledTimes(6);
    expect(fetchPage).toHaveBeenNthCalledWith(4, { courseId: 'patterns', cursor: null, limit: 50 });
  });
});

describe('activityPages', () => {
  it('yields every page as the api returned it, empty ones included', async () => {
    const empty: ActivityPage = { events: [], nextCursor: 'c3' };
    const { api } = fakeApi({
      first: { events: [event('a1')], nextCursor: 'c2' },
      c2: empty,
      c3: { events: [event('a2')], nextCursor: null },
    });
    const pages: ActivityPage[] = [];

    for await (const page of activityPages(api, 'patterns', 10)) pages.push(page);
    expect(pages).toHaveLength(3);
    expect(pages[1]).toBe(empty);
  });

  it('stops with an error when the api sends a cursor it already sent', async () => {
    const { api, fetchPage } = fakeApi({
      first: { events: [event('a1')], nextCursor: 'c2' },
      c2: { events: [event('a2')], nextCursor: 'c3' },
      c3: { events: [event('a3')], nextCursor: 'c2' },
    });
    const seen: number[] = [];

    await expect(async () => {
      for await (const page of activityPages(api, 'patterns')) seen.push(page.events.length);
    }).rejects.toThrow('Cursor repeated: c2');
    expect(seen).toEqual([1, 1, 1]);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });
});
