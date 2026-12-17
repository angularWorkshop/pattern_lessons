import type { CatalogApi } from './catalog.js';
import type { Pager } from './pager.js';
import type { FilterPanel, ResultsList, SearchBox } from './search-components.js';

export interface SearchScreen {
  box: SearchBox;
  filters: FilterPanel;
  pager: Pager;
  results: ResultsList;
  settled(): Promise<void>;
}

// TODO: create the parts of the search screen and coordinate them here.
// The parts never call each other: every change goes through this function,
// and it decides which page to request and where the answer goes.
export function createSearchMediator(api: CatalogApi): SearchScreen {
  throw new Error('Not implemented: createSearchMediator');
}
