import type { CatalogPage, CatalogQuery } from '../../src/catalog.js';
import { createSearchMediator } from '../../src/search-mediator.js';

// A fake catalog: five pages, one card per page, the card id shows the query it came from.
function fakeApi() {
  return {
    search: vi.fn(
      async (query: CatalogQuery): Promise<CatalogPage> => ({
        items: [{ id: `${query.text || 'all'}-${query.level}-${query.page}`, title: 'Course' }],
        totalPages: 5,
      }),
    ),
  };
}

const lastQuery = (api: ReturnType<typeof fakeApi>) => api.search.mock.lastCall?.[0];

describe('createSearchMediator', () => {
  it('loads the first page with an empty query right away', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    expect(screen.results.loading).toBe(true);

    await screen.settled();

    expect(api.search).toHaveBeenCalledWith({ text: '', level: 'all', tags: [], page: 1 });
    expect(screen.results.items.map((item) => item.id)).toEqual(['all-all-1']);
    expect(screen.results.loading).toBe(false);
    expect(screen.pager.totalPages).toBe(5);
  });

  it('a page change loads that page with the same filters', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    await screen.settled();
    screen.filters.setLevel('beginner');
    await screen.settled();

    screen.pager.goTo(3);
    await screen.settled();

    expect(lastQuery(api)).toEqual({ text: '', level: 'beginner', tags: [], page: 3 });
    expect(screen.results.items[0]?.id).toBe('all-beginner-3');
  });

  it('a new filter sends the search back to page 1', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    await screen.settled();
    screen.pager.goTo(4);
    await screen.settled();

    screen.filters.setLevel('advanced');
    await screen.settled();

    expect(screen.pager.page).toBe(1);
    expect(lastQuery(api)).toEqual({ text: '', level: 'advanced', tags: [], page: 1 });
  });

  it('typing a query and toggling a tag also start from page 1', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    await screen.settled();
    screen.pager.goTo(2);
    await screen.settled();

    screen.box.type('observer');
    await screen.settled();
    expect(lastQuery(api)).toEqual({ text: 'observer', level: 'all', tags: [], page: 1 });

    screen.pager.goTo(5);
    await screen.settled();
    screen.filters.toggleTag('typescript');
    await screen.settled();
    expect(lastQuery(api)).toEqual({ text: 'observer', level: 'all', tags: ['typescript'], page: 1 });
  });

  it('every user action sends exactly one request', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    await screen.settled();
    screen.pager.goTo(3);
    await screen.settled();
    api.search.mockClear();

    screen.filters.setLevel('intermediate');
    await screen.settled();
    screen.box.type('state');
    await screen.settled();
    screen.filters.clear();
    await screen.settled();

    expect(api.search).toHaveBeenCalledTimes(3);
  });

  it('an action that changes nothing sends no request', async () => {
    const api = fakeApi();
    const screen = createSearchMediator(api);
    await screen.settled();
    api.search.mockClear();

    screen.box.type('  ');
    screen.filters.clear();
    screen.pager.goTo(1);
    screen.pager.goTo(9);
    await screen.settled();

    expect(api.search).not.toHaveBeenCalled();
  });

  it('a late answer to an old query does not replace the newer results', async () => {
    const answers: Array<(page: CatalogPage) => void> = [];
    const api = { search: vi.fn(() => new Promise<CatalogPage>((resolve) => answers.push(resolve))) };
    const screen = createSearchMediator(api);
    screen.box.type('obs');
    screen.box.type('observer');

    answers[2]?.({ items: [{ id: 'observer', title: 'Observer' }], totalPages: 1 });
    answers[1]?.({ items: [{ id: 'obs', title: 'Obs' }], totalPages: 3 });
    answers[0]?.({ items: [{ id: 'all', title: 'All' }], totalPages: 7 });
    await screen.settled();
    await Promise.resolve();

    expect(screen.results.items.map((item) => item.id)).toEqual(['observer']);
    expect(screen.pager.totalPages).toBe(1);
  });

  it('a failed search shows an error in the list', async () => {
    const api = { search: vi.fn(() => Promise.reject(new Error('503'))) };
    const screen = createSearchMediator(api);

    await screen.settled();

    expect(screen.results.error).toBe('Search failed');
    expect(screen.results.items).toEqual([]);
    expect(screen.results.loading).toBe(false);
  });
});
