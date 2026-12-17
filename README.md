# Retry with exponential backoff for an unstable API request

The course page loads a course from an API that sometimes answers 503 or drops the connection. Write a general `retry` function driven by a policy (number of tries, doubling pauses with a cap, which errors are worth retrying), then use it to load a course: temporary failures are retried, a 404 is not.

## Files

- `src/retry.ts` — `delayBefore` and `retry`: write them (`RetryPolicy` and `RetryInfo` are ready)
- `src/course-loader.ts` — `isRetryable`, `COURSE_POLICY` and `loadCourse`: write them
- `src/http.ts` — `HttpError`, `NetworkError`, `Course`, `CourseApi`, ready (do not change)
- `tests/unit/retry.test.ts`, `tests/unit/course-loader.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
