export interface LoadMore<T> {
  next(count: number): Promise<T[]>;
  readonly done: boolean;
  close(): Promise<void>;
}

// TODO: a "Show more" reader over any async source: each next(count) gives the following items,
// reading no more of the source than it needs. close() stops the source.
export function createLoadMore<T>(source: AsyncIterable<T>): LoadMore<T> {
  throw new Error('Not implemented: createLoadMore');
}
