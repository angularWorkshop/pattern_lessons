import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    // tests/types/*.types.ts are type checks: only tsc in the status runner reads them.
    include: ['tests/**/*.test.ts'],
    // Worker threads live inside the Vitest process: when the runner stops a hung run, nothing keeps spinning.
    pool: 'threads',
    coverage: {
      enabled: false,
    },
  },
});
