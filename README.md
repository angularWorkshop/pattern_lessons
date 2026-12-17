# The Adapter pattern: from the course API response to the card model

The course catalog reads courses through its own `CourseSource` interface and shows `CourseCardModel` cards. The courses API client we got speaks differently: prices in kopecks, difficulty codes, optional fields, pages with a cursor, and `{ ok, error_code }` answers instead of exceptions. Write an adapter that turns one API course into a card model, and a source that wraps the API client in the `CourseSource` interface so the catalog works with it unchanged.

## Files

- `src/course-adapter.ts` — `toCourseCardModel`: write it
- `src/api-course-source.ts` — `createApiCourseSource`: write it
- `src/course-card.ts` — the card model, `CourseSource`, `DEFAULT_COVER`, ready (do not change)
- `src/courses-api.ts` — API types and the `CoursesApi` client interface, ready (do not change)
- `src/catalog.ts` — the catalog that uses `CourseSource`, ready (do not change)
- `tests/unit/course-adapter.test.ts`, `tests/unit/api-course-source.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
