# An idempotency key for submitting an exercise result

Submitting an exercise result is a POST that the client retries on temporary errors. If the server saved the result but the answer was lost, a plain retry saves it twice. Write `withIdempotency`, which makes the results endpoint answer a repeated key with the first result, and the submit command, which takes one key per submission and sends it with every retry.

## Files

- `src/idempotency.ts` — `withIdempotency`: write it
- `src/submit-command.ts` — `SUBMIT_POLICY` and `createSubmitCommand`: write them (`SubmitCommand` and `SubmitDeps` are ready)
- `src/retry.ts` — `retry` and `RetryPolicy` from the previous exercise, ready (do not change)
- `src/http.ts` — errors, `isTemporary` and request types, ready (do not change)
- `src/fake-results-server.ts` — the results endpoint in memory, built on `withIdempotency` (do not change)
- `tests/unit/idempotency.test.ts`, `tests/unit/submit-command.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
