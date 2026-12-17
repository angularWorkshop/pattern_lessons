import type { CodeChecker, LoadCodeChecker } from './code-checker';
import { createLazy } from './lazy';

export interface LazyCodeChecker extends CodeChecker {
  preload(): Promise<void>;
  readonly loaded: boolean;
}

export function createLazyChecker(load: LoadCodeChecker): LazyCodeChecker {
  const checker = createLazy(load);

  return {
    async check(code) {
      const real = await checker.get();
      return real.check(code);
    },
    async format(code) {
      const real = await checker.get();
      return real.format(code);
    },
    async preload() {
      await checker.get();
    },
    get loaded() {
      return checker.loaded;
    },
  };
}
