# Catalog search with input debounce and cancellation of stale requests

The catalog search sends a request on every keystroke, and a slow answer to an old query sometimes replaces the results of the new one. Write `debounce`, which waits until typing stops, and a search that sends one request per pause, aborts the previous request and never shows the results or errors of a query that is no longer current.

## Files

- `src/debounce.ts` — `debounce`: write it (`Debounced` is ready)
- `src/search.ts` — `SEARCH_DELAY_MS` and `createSearch`: write them (the types are ready)
- `src/catalog.ts` — `Course`, `FindCourses` and a fake catalog whose requests wait for the test, ready (do not change)
- `tests/unit/debounce.test.ts`, `tests/unit/search.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
