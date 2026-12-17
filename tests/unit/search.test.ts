import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeCatalog, type Course } from '../../src/catalog';
import { SEARCH_DELAY_MS, createSearch } from '../../src/search';

const patterns: Course = { id: 'patterns', title: 'Design Patterns' };
const typescript: Course = { id: 'ts', title: 'TypeScript' };

function callbacks() {
  return { onResults: vi.fn<(courses: Course[]) => void>(), onError: vi.fn<(error: unknown) => void>() };
}

describe('createSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits 300 ms after the last keystroke and sends one request with the trimmed text', async () => {
    const catalog = createFakeCatalog();
    const search = createSearch(catalog.find, callbacks());

    search.input('p');
    search.input('pa');
    search.input('  pat ');
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY_MS - 1);
    expect(catalog.requests).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);

    expect(SEARCH_DELAY_MS).toBe(300);
    expect(catalog.requests.map((r) => r.query)).toEqual(['pat']);
  });

  it('delivers the results of the current request', async () => {
    const catalog = createFakeCatalog();
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    catalog.request(0).respond([patterns]);
    await vi.advanceTimersByTimeAsync(0);

    expect(cb.onResults).toHaveBeenCalledWith([patterns]);
  });

  it('aborts the previous request when a new search starts', async () => {
    const catalog = createFakeCatalog();
    const search = createSearch(catalog.find, callbacks());

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    search.input('type');
    await vi.advanceTimersByTimeAsync(300);

    expect(catalog.request(0).signal.aborted).toBe(true);
    expect(catalog.request(1).signal.aborted).toBe(false);
  });

  it('ignores a late answer of an old request even if the server ignored the abort', async () => {
    const catalog = createFakeCatalog({ honorsAbort: false });
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    search.input('type');
    await vi.advanceTimersByTimeAsync(300);
    catalog.request(1).respond([typescript]);
    catalog.request(0).respond([patterns]);
    catalog.request(0).fail(new Error('late'));
    await vi.advanceTimersByTimeAsync(0);

    expect(cb.onResults).toHaveBeenCalledTimes(1);
    expect(cb.onResults).toHaveBeenCalledWith([typescript]);
    expect(cb.onError).not.toHaveBeenCalled();
  });

  it('does not report the abort of an old request as an error', async () => {
    const catalog = createFakeCatalog();
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    search.input('type');
    await vi.advanceTimersByTimeAsync(300);

    expect(cb.onError).not.toHaveBeenCalled();
  });

  it('reports an error of the current request', async () => {
    const catalog = createFakeCatalog();
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);
    const failure = new Error('Search is unavailable');

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    catalog.request(0).fail(failure);
    await vi.advanceTimersByTimeAsync(0);

    expect(cb.onError).toHaveBeenCalledWith(failure);
    expect(cb.onResults).not.toHaveBeenCalled();
  });

  it('clears the results for an empty query without a request and aborts the one in flight', async () => {
    const catalog = createFakeCatalog();
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    search.input('   ');
    await vi.advanceTimersByTimeAsync(300);

    expect(cb.onResults).toHaveBeenCalledWith([]);
    expect(catalog.requests).toHaveLength(1);
    expect(catalog.request(0).signal.aborted).toBe(true);
  });

  it('on dispose drops the waiting search and aborts the request in flight', async () => {
    const catalog = createFakeCatalog({ honorsAbort: false });
    const cb = callbacks();
    const search = createSearch(catalog.find, cb);

    search.input('pat');
    await vi.advanceTimersByTimeAsync(300);
    search.input('type');
    search.dispose();
    await vi.advanceTimersByTimeAsync(1000);
    catalog.request(0).respond([patterns]);
    await vi.advanceTimersByTimeAsync(0);

    expect(catalog.requests).toHaveLength(1);
    expect(catalog.request(0).signal.aborted).toBe(true);
    expect(cb.onResults).not.toHaveBeenCalled();
  });
});
