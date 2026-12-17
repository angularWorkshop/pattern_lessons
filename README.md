# A course builder for progress tests

Progress tests need courses with sections and exercises in different states, and writing them as object literals takes twenty lines per test. Write `aCourse()`: an immutable builder with valid defaults and readable steps, plus a small course mother with named courses for common situations. The builder lives in `src/testing/` and is checked by the tests.

## Files

- `src/testing/course-builder.ts` — `aCourse`, `CourseBuilder`, `SectionBuilder`, `ExerciseBuilder`
- `src/testing/course-mother.ts` — `courses.notStarted()`, `courses.halfDone()`, `courses.completed()`
- `src/course.ts` — ready-made course types, `validateCourse`, `courseProgress`, `nextExercise`, do not change
- `tests/unit/course-builder.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
