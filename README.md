# Ports and adapters: a course repository port and a REST adapter

The course catalog page loads courses with `fetch` and parses the server DTO right inside the page code. Move HTTP and the DTO out of it: the catalog should depend only on the `CourseRepository` port, and a REST adapter should implement that port over a `fetch`-like function, turning HTTP statuses and network failures into `CourseRepositoryError`.

## Files

- `src/rest-course-repository.ts` — `createRestCourseRepository`: the REST adapter
- `src/catalog.ts` — `loadCatalog` and `openCourse` on top of the port
- `src/course-repository.ts` — the port `CourseRepository` and `CourseRepositoryError`, do not change
- `src/course.ts`, `src/http.ts` — ready-made types, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
