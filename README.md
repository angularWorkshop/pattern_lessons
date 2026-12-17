# Split the course page into a container and a list

The old `CoursePage` loads courses and progress from the repository, filters and formats them in one method, so it can be checked only with a repository. Split it: a presentational function `courseListView` builds the list view model from plain props, and a container `loadCoursePage` gets the data from the repository and turns it into props. Together they must show the same page as the old class.

## Files

- `src/course-list-view.ts` — `courseListView`: write it
- `src/course-page-container.ts` — `loadCoursePage` and `openCoursePage`: write them (`CoursePageDeps` is ready)
- `src/courses.ts` — types, `CourseRepository`, `CourseListProps`, `CourseListViewModel`, ready (do not change)
- `src/legacy-course-page.ts` — the old `CoursePage`, ready (do not change)
- `tests/unit/course-list-view.test.ts`, `tests/unit/course-page-container.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
