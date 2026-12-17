# Separate commands and queries in the progress module

The old `LegacyProgress` mixes changes and questions: completing an exercise returns the percent, asking for the next exercise marks it as opened, asking for the percent cleans the stored data. Split the module: commands change the progress and return nothing, queries answer questions and never write to the store.

## Files

- `src/progress-commands.ts` — `createProgressCommands`: write it
- `src/progress-queries.ts` — `createProgressQueries`: write it
- `src/progress-api.ts` — `ProgressCommands` and `ProgressQueries`, ready (do not change)
- `src/progress-store.ts` — `ProgressData`, `ProgressStore`, `Clock` and an in-memory store, ready (do not change)
- `src/legacy-progress.ts` — the old module, to read (do not change)
- `tests/unit/progress-cqrs.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
