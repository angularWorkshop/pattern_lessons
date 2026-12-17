import type { CodeChecker, LoadCodeChecker } from './code-checker';

export interface LazyCodeChecker extends CodeChecker {
  preload(): Promise<void>;
  readonly loaded: boolean;
}

// TODO: return a CodeChecker that loads the real checker only when it is needed for the first time.
export function createLazyChecker(load: LoadCodeChecker): LazyCodeChecker {
  throw new Error('Not implemented: createLazyChecker');
}
