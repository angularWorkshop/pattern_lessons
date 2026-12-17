# Fix a storage interface that forces a read-only implementation to have `save`

The progress storage interface has `load`, `save` and `clear`, so the read-only snapshot storage that teachers use for previews has to fake `save` and `clear` by throwing. Split the interface into a reader and a writer, make the snapshot only a reader, and make the progress summary depend only on reading.

## Files

- `src/progress-store.ts` — `ProgressReader`, `ProgressWriter`, `ProgressStorage`: split the interface
- `src/snapshot-storage.ts` — `createSnapshotStorage`: make it read-only
- `src/progress-summary.ts` — `progressSummary`: make it depend only on reading
- `src/memory-storage.ts`, `src/complete-lesson.ts`, `src/progress.ts` — ready (do not change)
- `tests/unit/storage.test.ts` — behavior checks (read them, do not change)
- `tests/types/storage.types.ts` — type checks for `tsc` (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. Until the interface is split, the terminal shows a red `TYPE ERRORS` block from `tests/types/storage.types.ts`: that is part of the task. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
