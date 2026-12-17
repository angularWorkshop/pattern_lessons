import { describe, expect, it, vi } from 'vitest';
import { createPagination } from '../../src/pagination';

describe('createPagination', () => {
  it('starts on the first page and describes it', () => {
    const pagination = createPagination({ totalItems: 45, pageSize: 10 });

    expect(pagination.state()).toEqual({
      page: 1,
      pageCount: 5,
      totalItems: 45,
      from: 1,
      to: 10,
      hasPrev: false,
      hasNext: true,
    });
  });

  it('moves with next and prev and stops at the edges', () => {
    const pagination = createPagination({ totalItems: 45, pageSize: 10, initialPage: 4 });

    pagination.next();
    expect(pagination.state()).toMatchObject({ page: 5, from: 41, to: 45, hasNext: false, hasPrev: true });
    pagination.next();
    expect(pagination.state().page).toBe(5);

    pagination.goTo(1);
    pagination.prev();
    expect(pagination.state().page).toBe(1);
  });

  it('keeps goTo and the initial page inside the existing pages', () => {
    const pagination = createPagination({ totalItems: 45, pageSize: 10, initialPage: 9 });
    expect(pagination.state().page).toBe(5);

    pagination.goTo(0);
    expect(pagination.state().page).toBe(1);
    pagination.goTo(3);
    expect(pagination.state().page).toBe(3);
  });

  it('has one empty page when there are no items', () => {
    const pagination = createPagination({ totalItems: 0, pageSize: 10 });

    expect(pagination.state()).toEqual({
      page: 1,
      pageCount: 1,
      totalItems: 0,
      from: 0,
      to: 0,
      hasPrev: false,
      hasNext: false,
    });
  });

  it('moves back to the last page when the list gets shorter', () => {
    const pagination = createPagination({ totalItems: 45, pageSize: 10, initialPage: 5 });

    pagination.setTotalItems(12);

    expect(pagination.state()).toMatchObject({ page: 2, pageCount: 2, from: 11, to: 12, totalItems: 12 });
  });

  it('rejects a page size that is not positive', () => {
    expect(() => createPagination({ totalItems: 10, pageSize: 0 })).toThrow('pageSize must be positive');
  });

  it('notifies subscribers once per real change of the page or the items, with the new state', () => {
    const pagination = createPagination({ totalItems: 30, pageSize: 10 });
    const listener = vi.fn();
    pagination.subscribe(listener);

    pagination.next();
    pagination.goTo(2);
    pagination.prev();
    pagination.prev();
    pagination.setTotalItems(30);

    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenNthCalledWith(1, expect.objectContaining({ page: 2 }));
    expect(listener).toHaveBeenNthCalledWith(2, expect.objectContaining({ page: 1 }));

    pagination.setTotalItems(31);
    expect(listener).toHaveBeenCalledTimes(3);
    expect(listener).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageCount: 4, totalItems: 31 }));
  });

  it('stops notifying after unsubscribe and keeps two controllers apart', () => {
    const first = createPagination({ totalItems: 30, pageSize: 10 });
    const second = createPagination({ totalItems: 30, pageSize: 10 });
    const listener = vi.fn();
    const unsubscribe = first.subscribe(listener);

    unsubscribe();
    first.next();

    expect(listener).not.toHaveBeenCalled();
    expect(second.state().page).toBe(1);
  });
});
