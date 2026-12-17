# Timeout and cancellation in an HTTP client wrapper

A slow API leaves the course page with an endless spinner, and a request for a page the user already left keeps running. Write `withTimeout`, which runs a task with a time limit and lets the caller cancel it through an `AbortSignal`, and a small GET client that runs every request through it.

## Files

- `src/timeout.ts` — `withTimeout`: write it
- `src/http-client.ts` — `createHttpClient`: write it (the types are ready)
- `src/errors.ts` — `HttpError`, `TimeoutError`, `CanceledError`, ready (do not change)
- `src/fake-fetch.ts` — a fetch whose requests wait for the test to answer them, ready (do not change)
- `tests/unit/timeout.test.ts`, `tests/unit/http-client.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
