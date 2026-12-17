# The Facade pattern: course progress with load, complete, and summary

The lesson page needs three platform subsystems: the catalog with the course outline, the progress store, and achievements. Each has its own API, and calling all three from the page means knowing their order, their arguments, and what to do when one of them fails. Write a summary builder and a `CourseProgressFacade` class with three methods, `load`, `completeExercise`, and `getSummary`, so the page works only through them.

## Files

- `src/progress-summary.ts` — `buildSummary`: write it
- `src/course-progress-facade.ts` — `CourseProgressFacade`: write it
- `src/subsystems.ts` — subsystem interfaces and result types, ready (do not change)
- `src/lesson-page.ts` — the lesson page that uses `CourseProgress`, ready (do not change)
- `tests/unit/progress-summary.test.ts`, `tests/unit/course-progress-facade.test.ts` — behavior checks (read them, do not change)
- `tests/unit/fakes.ts` — fake subsystems for the tests that record every call

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
