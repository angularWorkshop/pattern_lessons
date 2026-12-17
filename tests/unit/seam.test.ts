import type { FetchResponse, Fetcher, LessonHeader, LessonOutline, OutlineDto } from '../../src/http.js';
import { openLesson } from '../../src/lesson-page.js';
import { loadLessonOutline } from '../../src/outline.js';

// The tests call the functions with the seam in place: an optional fetcher as the last argument.
const load: (lessonId: string, fetcher?: Fetcher) => Promise<LessonOutline> = loadLessonOutline;
const open: (lessonId: string, fetcher?: Fetcher) => Promise<LessonHeader> = openLesson;

const reply = (body: OutlineDto, status = 200): FetchResponse => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const outlineDto: OutlineDto = { title: ' Closures ', blocks: ['Intro', 'Example', 'Quiz'], duration_sec: 610 };

const fakeFetcher = (response: FetchResponse = reply(outlineDto)) => vi.fn<Fetcher>(async () => response);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadLessonOutline with a fetcher', () => {
  it('returns the outline from the fake fetcher', async () => {
    expect(await load('closures', fakeFetcher())).toEqual({
      title: 'Closures',
      blocks: ['Intro', 'Example', 'Quiz'],
      minutes: 11,
    });
  });

  it('requests the outline URL once', async () => {
    const fetcher = fakeFetcher();

    await load('intro to ts', fetcher);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith('/api/lessons/intro%20to%20ts/outline');
  });

  it('does not touch the global fetch when a fetcher is passed', async () => {
    const globalFetch = vi.fn();
    vi.stubGlobal('fetch', globalFetch);

    await load('closures', fakeFetcher());

    expect(globalFetch).not.toHaveBeenCalled();
  });

  it('fills in defaults for missing blocks and duration', async () => {
    expect(await load('empty', fakeFetcher(reply({ title: 'Empty' })))).toEqual({ title: 'Empty', blocks: [], minutes: 0 });
  });

  it('throws on a response that is not ok', async () => {
    await expect(load('missing', fakeFetcher(reply(outlineDto, 404)))).rejects.toThrow('Outline request failed: 404');
  });

  it('passes a network error through', async () => {
    const fetcher = vi.fn<Fetcher>(async () => {
      throw new Error('Network is down');
    });

    await expect(load('closures', fetcher)).rejects.toThrow('Network is down');
  });

  it('two calls with different fetchers use each its own', async () => {
    const first = fakeFetcher(reply({ title: 'First' }));
    const second = fakeFetcher(reply({ title: 'Second' }));

    expect((await load('a', first)).title).toBe('First');
    expect((await load('b', second)).title).toBe('Second');
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('without a fetcher it still uses the global fetch, as before', async () => {
    const globalFetch = vi.fn(async () => reply(outlineDto));
    vi.stubGlobal('fetch', globalFetch);

    expect((await load('closures')).title).toBe('Closures');
    expect(globalFetch).toHaveBeenCalledWith('/api/lessons/closures/outline');
  });
});

describe('openLesson with a fetcher', () => {
  it('builds the header through the fetcher it was given', async () => {
    const fetcher = fakeFetcher();

    expect(await open('closures', fetcher)).toEqual({ title: 'Closures', summary: '11 min, 3 blocks' });
    expect(fetcher).toHaveBeenCalledWith('/api/lessons/closures/outline');
  });

  it('does not touch the global fetch when a fetcher is passed', async () => {
    const globalFetch = vi.fn();
    vi.stubGlobal('fetch', globalFetch);

    await open('closures', fakeFetcher());

    expect(globalFetch).not.toHaveBeenCalled();
  });

  it('without a fetcher it still uses the global fetch, as before', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply({ title: 'Arrays', blocks: ['One'], duration_sec: 60 })));

    expect(await open('arrays')).toEqual({ title: 'Arrays', summary: '1 min, 1 blocks' });
  });
});
