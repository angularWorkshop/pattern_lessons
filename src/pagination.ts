import type { PaginationController, PaginationOptions } from './pagination-types';

// TODO: keep the page, the number of pages and the item range here, without any markup,
// and tell subscribers when something they can see has changed.
export function createPagination(options: PaginationOptions): PaginationController {
  void options;
  throw new Error('Not implemented: createPagination');
}
