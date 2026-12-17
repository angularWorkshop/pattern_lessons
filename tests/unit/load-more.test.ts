import type { ActivityApi, ActivityPage, ActivityQuery } from '../../src/activity.js';
import { activityEvents } from '../../src/activity-feed.js';
import { createLoadMore } from '../../src/load-more.js';

// An api with `total` events, `limit` per page.
function pagedApi(total: number) {
  const fetchPage = vi.fn(async ({ cursor, limit }: ActivityQuery): Promise<ActivityPage> => {
    const start = cursor === null ? 0 : Number(cursor);
    const end = Math.min(start + limit, total);
    const events = [];
    for (let i = start; i < end; i += 1) {
      events.push({ id: `a${i + 1}`, kind: 'lesson-started' as const, userId: 'u1', at: '2026-12-17T10:00:00Z' });
    }
    return { events, nextCursor: end < total ? String(end) : null };
  });
  const api: ActivityApi = { fetchPage };
  return { api, fetchPage };
}

// A source that counts pulled items and notes when it was closed.
function trackedSource(total: number) {
  const state = { pulled: 0, closed: false };
  const source: AsyncIterable<number> = {
    async *[Symbol.asyncIterator]() {
      try {
        for (let i = 1; i <= total; i += 1) {
          state.pulled += 1;
          yield i;
        }
      } finally {
        state.closed = true;
      }
    },
  };
  return { source, state };
}

describe('createLoadMore', () => {
  it('does not read the source before the first next', async () => {
    const { api, fetchPage } = pagedApi(30);

    const loader = createLoadMore(activityEvents(api, 'patterns', 25));
    expect(loader.done).toBe(false);
    expect(fetchPage).not.toHaveBeenCalled();
  });

  it('returns chunks of the requested size and loads a page only when a chunk needs it', async () => {
    const { api, fetchPage } = pagedApi(30);
    const loader = createLoadMore(activityEvents(api, 'patterns', 25));

    const first = await loader.next(10);
    expect(first.map((item) => item.id)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10']);
    expect(fetchPage).toHaveBeenCalledTimes(1);

    const second = await loader.next(10);
    expect(second[0]?.id).toBe('a11');
    expect(fetchPage).toHaveBeenCalledTimes(1);

    const third = await loader.next(10);
    expect(third.map((item) => item.id)).toEqual(['a21', 'a22', 'a23', 'a24', 'a25', 'a26', 'a27', 'a28', 'a29', 'a30']);
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it('returns what is left at the end and becomes done', async () => {
    const { source } = trackedSource(5);
    const loader = createLoadMore(source);

    expect(await loader.next(3)).toEqual([1, 2, 3]);
    expect(loader.done).toBe(false);
    expect(await loader.next(3)).toEqual([4, 5]);
    expect(loader.done).toBe(true);
  });

  it('returns an empty list after the end without reading the source again', async () => {
    const { api, fetchPage } = pagedApi(4);
    const loader = createLoadMore(activityEvents(api, 'patterns', 10));

    expect(await loader.next(10)).toHaveLength(4);
    expect(await loader.next(10)).toEqual([]);
    expect(await loader.next(10)).toEqual([]);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('pulls exactly as many items as asked', async () => {
    const { source, state } = trackedSource(100);
    const loader = createLoadMore(source);

    await loader.next(4);
    expect(state.pulled).toBe(4);
    expect(await loader.next(0)).toEqual([]);
    expect(state.pulled).toBe(4);
  });

  it('close stops the source, runs its finally block and makes the loader done', async () => {
    const { source, state } = trackedSource(100);
    const loader = createLoadMore(source);

    await loader.next(2);
    await loader.close();
    expect(state.closed).toBe(true);
    expect(loader.done).toBe(true);
    expect(await loader.next(5)).toEqual([]);
    expect(state.pulled).toBe(2);
  });

  it('two loaders over one feed read it independently', async () => {
    const { api } = pagedApi(30);
    const feed = activityEvents(api, 'patterns', 25);
    const sidebar = createLoadMore(feed);
    const page = createLoadMore(feed);

    expect((await sidebar.next(3)).map((item) => item.id)).toEqual(['a1', 'a2', 'a3']);
    expect((await page.next(2)).map((item) => item.id)).toEqual(['a1', 'a2']);
    expect((await sidebar.next(1)).map((item) => item.id)).toEqual(['a4']);
  });
});
