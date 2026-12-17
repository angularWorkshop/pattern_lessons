# Extract a seam for an external dependency and pass it as a parameter

`loadLessonOutline` and `openLesson` call the global `fetch` themselves, so a test cannot run them without a network. Add a seam: let the caller pass a `Fetcher` as the last argument, with the real network as the default. Old calls without the argument keep working; tests pass a fake and check what was requested.

## Files

- `src/outline.ts` — `loadLessonOutline(lessonId, fetcher?)`: add the seam
- `src/lesson-page.ts` — `openLesson(lessonId, fetcher?)`: add the seam and pass it down
- `src/http.ts` — the `Fetcher` type, `browserFetcher` and the data types, ready (do not change)
- `tests/unit/seam.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
