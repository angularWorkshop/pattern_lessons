export interface PaginationOptions {
  totalItems: number;
  pageSize: number;
  initialPage?: number;
}

export interface PaginationState {
  page: number;
  pageCount: number;
  totalItems: number;
  // Numbers of the first and the last item on the page, counted from 1. Both 0 when there are no items.
  from: number;
  to: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export type PaginationListener = (state: PaginationState) => void;

// The pagination logic without any markup.
export interface PaginationController {
  state(): PaginationState;
  next(): void;
  prev(): void;
  goTo(page: number): void;
  setTotalItems(totalItems: number): void;
  subscribe(listener: PaginationListener): () => void;
}

// A UI over the controller: what it shows and what a click on one of its labels does.
export interface Pager {
  render(): string;
  click(label: string): void;
}
