# Check two implementations of one interface with shared contract tests

Progress comes from two places: the browser storage (`createLocalProgressReader`) and the platform API (`createHttpProgressReader`). Both implement `ProgressReader`. Write one set of contract checks that says what any reader must do; the same checks run on both real readers and must catch each broken reader prepared in the tests.

## Files

- `tests/student/progress-reader.cases.ts` — your contract checks, write them
- `src/progress-reader.ts` — `Progress`, `ProgressReader`, `ReaderFactory`, ready (do not change)
- `src/local-reader.ts`, `src/http-reader.ts` — the two readers, ready (do not change)
- `tests/reader-factories.ts` — creates each real reader with given data (do not change)
- `tests/student/progress-reader.test.ts` — runs your checks on both readers (do not change)
- `tests/unit/contract.check.test.ts` — checks of your checks (read it, do not change)
- `tests/unit/mutants/readers.ts` — broken readers your checks must catch (do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
