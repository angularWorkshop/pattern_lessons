import type { Catalog, CatalogApi, Clock } from './types';
import { withCache } from './with-cache';

export const COURSE_TTL_MS = 60_000;
export const SEARCH_TTL_MS = 10_000;

// TODO: every call goes to the API now. Put getCourse and search behind withCache,
// and make renameCourse drop what became stale.
export function createCatalog(api: CatalogApi, clock: Clock): Catalog {
  return {
    getCourse: (id) => api.getCourse(id),
    search: (query, page) => api.search(query, page),
    renameCourse: (id, title) => api.renameCourse(id, title),
  };
}
