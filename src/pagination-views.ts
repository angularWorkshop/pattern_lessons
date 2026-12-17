import type { PaginationController, Pager } from './pagination-types';

function pageNumbers(page: number, pageCount: number): Array<number | '…'> {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const result: Array<number | '…'> = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);
  if (start > 2) result.push('…');
  for (let n = start; n <= end; n++) result.push(n);
  if (end < pageCount - 1) result.push('…');
  result.push(pageCount);
  return result;
}

// Arrows and page numbers: ‹ 1 … 4 [5] 6 … 10 ›
export function createLinksPager(controller: PaginationController): Pager {
  return {
    render() {
      const { page, pageCount, hasPrev, hasNext } = controller.state();
      const parts = pageNumbers(page, pageCount).map((n) => (n === page ? `[${n}]` : String(n)));
      if (hasPrev) parts.unshift('‹');
      if (hasNext) parts.push('›');
      return parts.join(' ');
    },
    click(label) {
      if (label === '‹') controller.prev();
      else if (label === '›') controller.next();
      else if (/^\d+$/.test(label)) controller.goTo(Number(label));
    },
  };
}

// One line for a narrow screen: Page 2 of 5
export function createCompactPager(controller: PaginationController): Pager {
  return {
    render() {
      const { page, pageCount } = controller.state();
      return `Page ${page} of ${pageCount}`;
    },
    click(label) {
      if (label === 'Previous') controller.prev();
      if (label === 'Next') controller.next();
    },
  };
}
