# The Adapter pattern: a Promise interface over a callback analytics SDK

The platform sends analytics through its own `Analytics` interface, where every method returns a Promise. The third-party SDK we got works with callbacks: each method takes a callback last and calls it with `(error, result)`, and errors are plain `{ code, message }` objects. Write a generic `promisify` that turns such a function into one that returns a Promise, and an adapter that wraps the SDK in the `Analytics` interface so the platform code works with it unchanged.

## Files

- `src/promisify.ts` — `promisify`: write it
- `src/analytics-adapter.ts` — `createAnalytics`: write it
- `src/analytics-sdk.ts` — the SDK types, ready (do not change)
- `src/analytics.ts` — the `Analytics` interface and `AnalyticsError`, ready (do not change)
- `src/lesson-events.ts` — platform code that uses `Analytics`, ready (do not change)
- `tests/unit/promisify.test.ts`, `tests/unit/analytics-adapter.test.ts` — behavior checks (read them, do not change)
- `tests/unit/fake-sdk.ts` — a fake SDK for the tests that answers after 50 ms

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
