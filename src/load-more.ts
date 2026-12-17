export interface LoadMore<T> {
  next(count: number): Promise<T[]>;
  readonly done: boolean;
  close(): Promise<void>;
}

export function createLoadMore<T>(source: AsyncIterable<T>): LoadMore<T> {
  let iterator: AsyncIterator<T> | null = null;
  let done = false;

  return {
    get done() {
      return done;
    },

    async next(count) {
      const items: T[] = [];
      if (done || count <= 0) return items;
      iterator ??= source[Symbol.asyncIterator]();
      while (items.length < count) {
        const result = await iterator.next();
        if (result.done) {
          done = true;
          break;
        }
        items.push(result.value);
      }
      return items;
    },

    async close() {
      if (done) return;
      done = true;
      await iterator?.return?.();
    },
  };
}
