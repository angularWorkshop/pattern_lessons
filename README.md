# The Decorator pattern: logging and timing for an async function

The course page loads a course with a `LoadCourse` function. We want to log every call and measure how long it takes, without touching the function itself or the page. Write two decorators, `withLogging` and `withTiming`: each takes an async function and returns a function with the same arguments and result that also logs or reports timing. Then wrap the course loader in both.

## Files

- `src/with-logging.ts` — `withLogging`: write it
- `src/with-timing.ts` — `withTiming`: write it
- `src/instrument.ts` — `instrumentLoadCourse`: write it
- `src/types.ts` — `AsyncFn`, `Logger`, `Clock`, `TimingReport`, ready (do not change)
- `src/course-page.ts` — the course page and the `LoadCourse` type, ready (do not change)
- `tests/unit/with-logging.test.ts`, `tests/unit/with-timing.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
