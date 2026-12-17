# Test the presentational list without repository mocks

The course page is already split: the container `loadCoursePage` talks to the repository, and `courseListView` builds the list from plain props. Write checks for `courseListView` in `tests/student/course-list-view.cases.ts`: plain props in, the view model out, no repository and no mocks. Your checks must pass on the real function and catch each broken version in `tests/unit/mutants/course-list-view.ts`.

## Files

- `tests/student/course-list-view.cases.ts` — `cases`: write your checks here
- `src/course-list-view.ts` — `courseListView`, the presentational function under test, ready (do not change)
- `src/course-page-container.ts` — the container with the repository, ready (do not change)
- `src/courses.ts` — types, ready (do not change)
- `tests/student/course-list-view.test.ts` — runs your checks on the real function (do not change)
- `tests/unit/course-list-view.check.test.ts`, `tests/unit/mutants/course-list-view.ts` — checks of your checks and the broken versions (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
