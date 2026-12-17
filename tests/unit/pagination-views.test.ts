import { describe, expect, it } from 'vitest';
import { createPagination } from '../../src/pagination';
import type { PaginationController, PaginationState } from '../../src/pagination-types';
import { createCompactPager, createLinksPager } from '../../src/pagination-views';

describe('createLinksPager', () => {
  it('shows every page of a short list with the current one in brackets', () => {
    const pager = createLinksPager(createPagination({ totalItems: 30, pageSize: 10, initialPage: 2 }));

    expect(pager.render()).toBe('‹ 1 [2] 3 ›');
  });

  it('hides the arrow that leads nowhere', () => {
    expect(createLinksPager(createPagination({ totalItems: 30, pageSize: 10 })).render()).toBe('[1] 2 3 ›');
    expect(createLinksPager(createPagination({ totalItems: 5, pageSize: 10 })).render()).toBe('[1]');
  });

  it('shortens a long list to the first, the last and the neighbours of the current page', () => {
    const pagination = createPagination({ totalItems: 100, pageSize: 10, initialPage: 5 });
    const pager = createLinksPager(pagination);

    expect(pager.render()).toBe('‹ 1 … 4 [5] 6 … 10 ›');
    pagination.goTo(2);
    expect(pager.render()).toBe('‹ 1 [2] 3 … 10 ›');
    pagination.goTo(10);
    expect(pager.render()).toBe('‹ 1 … 9 [10]');
    expect(createLinksPager(createPagination({ totalItems: 70, pageSize: 10 })).render()).toBe('[1] 2 3 4 5 6 7 ›');
  });

  it('turns clicks on arrows and numbers into controller calls', () => {
    const pagination = createPagination({ totalItems: 100, pageSize: 10 });
    const pager = createLinksPager(pagination);

    pager.click('›');
    pager.click('›');
    expect(pagination.state().page).toBe(3);
    pager.click('10');
    expect(pagination.state().page).toBe(10);
    pager.click('‹');
    pager.click('…');
    expect(pagination.state().page).toBe(9);
  });
});

describe('createCompactPager', () => {
  it('shows the page as one line and reacts to Previous and Next', () => {
    const pagination = createPagination({ totalItems: 45, pageSize: 10 });
    const pager = createCompactPager(pagination);

    expect(pager.render()).toBe('Page 1 of 5');
    pager.click('Next');
    pager.click('Next');
    pager.click('Previous');
    expect(pager.render()).toBe('Page 2 of 5');
  });
});

describe('two pagers over one controller', () => {
  it('stay in sync because the page lives only in the controller', () => {
    const pagination = createPagination({ totalItems: 30, pageSize: 10 });
    const links = createLinksPager(pagination);
    const compact = createCompactPager(pagination);

    links.click('3');
    expect(compact.render()).toBe('Page 3 of 3');
    compact.click('Previous');
    expect(links.render()).toBe('‹ 1 [2] 3 ›');
  });

  it('work over any controller with the same interface', () => {
    const state: PaginationState = { page: 4, pageCount: 9, totalItems: 90, from: 31, to: 40, hasPrev: true, hasNext: true };
    const calls: string[] = [];
    const fake: PaginationController = {
      state: () => state,
      next: () => calls.push('next'),
      prev: () => calls.push('prev'),
      goTo: (page) => calls.push(`goTo ${page}`),
      setTotalItems: () => calls.push('setTotalItems'),
      subscribe: () => () => undefined,
    };

    expect(createCompactPager(fake).render()).toBe('Page 4 of 9');
    expect(createLinksPager(fake).render()).toBe('‹ 1 … 3 [4] 5 … 9 ›');
    createLinksPager(fake).click('7');
    createCompactPager(fake).click('Next');
    expect(calls).toEqual(['goTo 7', 'next']);
  });
});
