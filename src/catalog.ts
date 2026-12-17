import type { Catalog, CatalogApi, Clock } from './types';
import { withCache } from './with-cache';

export const COURSE_TTL_MS = 60_000;
export const SEARCH_TTL_MS = 10_000;

export function createCatalog(api: CatalogApi, clock: Clock): Catalog {
  const getCourse = withCache((id: string) => api.getCourse(id), COURSE_TTL_MS, clock);
  const search = withCache((query: string, page: number) => api.search(query, page), SEARCH_TTL_MS, clock);

  return {
    getCourse,
    search: (query, page) => search(query.trim().toLowerCase(), page),
    async renameCourse(id, title) {
      await api.renameCourse(id, title);
      getCourse.invalidate(id);
      search.clear();
    },
  };
}
