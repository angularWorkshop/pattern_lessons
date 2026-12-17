# Contract tests for the in-memory and REST repositories

The review queue has two implementations of `SubmissionRepository`: the in-memory fake used in use case tests and the REST adapter used in production. Use case tests are only worth something while both behave the same. Write contract checks in `tests/student/repository.cases.ts`: one set of checks that runs against both repositories. Your checks must pass on both and catch six broken repositories, each with one real bug.

## Files

- `tests/student/repository.cases.ts` — your contract checks
- `tests/contract.ts` — `RepositoryFactory` and the `submission()` helper for test data
- `src/` — ready-made port, in-memory repository, REST adapter and a fake HTTP API, do not change
- `tests/unit/repository.check.test.ts` — checks your checks (read it, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
