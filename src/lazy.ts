export interface Lazy<T> {
  get(): Promise<T>;
  readonly loaded: boolean;
}

export function createLazy<T>(load: () => Promise<T>): Lazy<T> {
  let pending: Promise<T> | null = null;
  let loaded = false;

  return {
    get() {
      if (pending === null) {
        pending = load().then(
          (value) => {
            loaded = true;
            return value;
          },
          (error: unknown) => {
            pending = null;
            throw error;
          },
        );
      }
      return pending;
    },
    get loaded() {
      return loaded;
    },
  };
}
