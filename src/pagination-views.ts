import type { PaginationController, Pager } from './pagination-types';

// TODO: two different UIs over the same controller. They show its state
// and turn clicks into its methods; the page itself lives only in the controller.

// Arrows and page numbers: ‹ 1 … 4 [5] 6 … 10 ›
export function createLinksPager(controller: PaginationController): Pager {
  void controller;
  throw new Error('Not implemented: createLinksPager');
}

// One line for a narrow screen: Page 2 of 5
export function createCompactPager(controller: PaginationController): Pager {
  void controller;
  throw new Error('Not implemented: createCompactPager');
}
