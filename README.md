# Layers, ports and use cases of the Course Runtime

The Course Runtime is the part of the learning platform that starts lessons, records completed exercises and builds the course outline for a student. The domain rules and in-memory fakes are ready. Describe the ports the application needs (course catalog, progress store, clock) and write three use cases that depend only on these ports and the domain.

## Files

- `src/application/ports.ts` — `CourseCatalog`, `ProgressStore`, `Clock`: describe them
- `src/application/start-lesson.ts` — `createStartLesson`: write it
- `src/application/complete-exercise.ts` — `createCompleteExercise`: write it
- `src/application/course-outline.ts` — `createGetCourseOutline`: write it
- `src/application/course-runtime.ts` — `createCourseRuntime`, assembles the three use cases, ready (do not change)
- `src/domain/course.ts` — course and progress types and rules, ready (do not change)
- `src/testing/*.ts` — in-memory catalog, progress store, fixed clock and a sample course, ready (do not change)
- `tests/unit/*.test.ts` — behavior and dependency rule checks (read them, do not change)
- `tests/types/ports.types.ts` — type checks for `tsc` (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
