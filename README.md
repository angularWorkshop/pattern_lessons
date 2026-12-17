# The Decorator pattern: a cache for a read-only request

The course catalog sends every `getCourse` and `search` to the API, even when the same course was loaded a second ago. Write a `withCache` decorator that keeps the call shape of an async function and remembers its answers by arguments for a set time, then put the catalog reads behind it and make a rename drop the stale entries.

## Files

- `src/with-cache.ts` — `withCache`: write it
- `src/catalog.ts` — `createCatalog`: add caching to it
- `src/types.ts` — `AsyncFn`, `CachedFn`, `Clock`, catalog types, ready (do not change)
- `tests/unit/with-cache.test.ts`, `tests/unit/catalog.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
