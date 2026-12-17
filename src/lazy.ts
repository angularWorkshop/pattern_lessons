export interface Lazy<T> {
  get(): Promise<T>;
  readonly loaded: boolean;
}

// TODO: load the value on the first get and give every later get the same value.
export function createLazy<T>(load: () => Promise<T>): Lazy<T> {
  throw new Error('Not implemented: createLazy');
}
