# An async iterator for paged loading of activity events

The activity API returns course events page by page, with a cursor to the next page. Write an async iterator over it: pages and then single events that load the next page only when the loop needs it, stop on a repeated cursor and can be iterated again. On top of it, write a "load more" reader that hands out events in chunks of any size and can be closed.

## Files

- `src/activity-feed.ts` — `activityPages`, `activityEvents`: write them
- `src/load-more.ts` — `createLoadMore`: write it
- `src/activity.ts` — event and page types, the `ActivityApi` interface and `DEFAULT_PAGE_SIZE`, ready (do not change)
- `tests/unit/activity-feed.test.ts`, `tests/unit/load-more.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
