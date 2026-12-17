# A queue for delayed submission of progress events

The lesson page sends a request for every progress event, and when the network drops for a minute the events are lost. Write a factory of progress commands (plain data with an id and a time) and a queue that collects them, sends them in batches one request at a time, puts a failed batch back at the head and retries it after a delay.

## Files

- `src/progress-commands.ts` — `createProgressCommands`: write it (the types are ready)
- `src/progress-queue.ts` — `createProgressQueue`: write it (the types are ready)
- `src/progress-api.ts` — `ProgressCommand`, `SendBatch`, `Clock` and a fake progress API whose requests wait for the test, ready (do not change)
- `tests/unit/progress-commands.test.ts`, `tests/unit/progress-queue.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
