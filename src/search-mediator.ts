import type { CatalogApi, CatalogQuery } from './catalog.js';
import { Pager } from './pager.js';
import { FilterPanel, ResultsList, SearchBox } from './search-components.js';

export interface SearchScreen {
  box: SearchBox;
  filters: FilterPanel;
  pager: Pager;
  results: ResultsList;
  settled(): Promise<void>;
}

export function createSearchMediator(api: CatalogApi): SearchScreen {
  let lastRequest = 0;
  let pending: Promise<void> = Promise.resolve();

  const load = (): void => {
    const request = ++lastRequest;
    const query: CatalogQuery = { text: box.text, level: filters.level, tags: [...filters.tags], page: pager.page };
    results.showLoading();
    pending = api.search(query).then(
      (page) => {
        if (request !== lastRequest) return;
        pager.setTotal(page.totalPages);
        results.show(page.items);
      },
      () => {
        if (request !== lastRequest) return;
        results.showError('Search failed');
      },
    );
  };

  const onQueryChanged = (): void => {
    pager.reset();
    load();
  };

  const box = new SearchBox(onQueryChanged);
  const filters = new FilterPanel(onQueryChanged);
  const pager = new Pager(load);
  const results = new ResultsList();

  load();
  return { box, filters, pager, results, settled: () => pending };
}
