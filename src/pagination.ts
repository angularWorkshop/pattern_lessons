import type { PaginationController, PaginationListener, PaginationOptions, PaginationState } from './pagination-types';

export function createPagination(options: PaginationOptions): PaginationController {
  if (options.pageSize <= 0) throw new Error('pageSize must be positive');

  const { pageSize } = options;
  let totalItems = options.totalItems;
  let page = 1;
  const listeners = new Set<PaginationListener>();

  const pageCount = () => Math.max(1, Math.ceil(totalItems / pageSize));
  const clamp = (value: number) => Math.min(Math.max(1, value), pageCount());

  function state(): PaginationState {
    const count = pageCount();
    return {
      page,
      pageCount: count,
      totalItems,
      from: totalItems === 0 ? 0 : (page - 1) * pageSize + 1,
      to: Math.min(page * pageSize, totalItems),
      hasPrev: page > 1,
      hasNext: page < count,
    };
  }

  function update(nextPage: number, nextTotal = totalItems) {
    const before = state();
    totalItems = nextTotal;
    page = clamp(nextPage);
    const after = state();
    if (before.page === after.page && before.pageCount === after.pageCount && before.totalItems === after.totalItems) return;
    for (const listener of [...listeners]) listener(after);
  }

  page = clamp(options.initialPage ?? 1);

  return {
    state,
    next: () => update(page + 1),
    prev: () => update(page - 1),
    goTo: (target) => update(target),
    setTotalItems: (total) => update(page, total),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
