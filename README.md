# The Observer pattern: a typed source of course progress events

The progress module has to tell the badge, analytics and toast code that an exercise, a topic or the whole course is done, without knowing about any of them. Write a typed event emitter (`on` with an unsubscribe function, `once`, `emit`, `listenerCount`) and a progress module that publishes `exercise-completed`, `topic-completed` and `course-completed` through it.

## Files

- `src/emitter.ts` — `TypedEmitter`: write it
- `src/course-progress.ts` — `createCourseProgress`: write it
- `src/events.ts` — the event map `ProgressEvents` and `ProgressPublisher`, ready (do not change)
- `src/course.ts` — the course outline and sample data, ready (do not change)
- `tests/unit/emitter.test.ts`, `tests/unit/course-progress.test.ts` — behavior checks (read them, do not change)
- `tests/types/emitter.types.ts` — type checks for `tsc` (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
