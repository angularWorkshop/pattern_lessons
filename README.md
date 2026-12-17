# Find and fix singleton state that leaks from test to test

The course catalog uses one shared client: `initCourseClient` creates it at startup, `getCourseClient` returns it anywhere in the code, `resetCourseClient` drops it between tests. Tests that pass on their own fail when run together: a course loaded in one test shows up in the next one, a locale from one client reaches another, and code that forgot to initialize the client quietly talks to the real API. Find what survives from one test to the next and fix it.

## Files

- `src/client-instance.ts` — `initCourseClient`, `getCourseClient`, `resetCourseClient`: find and fix the bugs
- `src/course-client.ts` — the `CourseClient` class: find and fix the bugs
- `src/course.ts` — `Course` and `ClientConfig` types, ready (do not change)
- `tests/unit/course-client.test.ts`, `tests/unit/client-instance.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
