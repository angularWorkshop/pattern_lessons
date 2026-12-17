# An in-memory repository for use case tests without HTTP

Mentors take homework submissions from a review queue and approve them or ask for changes. The production code talks to the server through a REST adapter, so its use cases cannot be tested without a network. Write an in-memory repository that keeps the port's contract (copies, versions, sorting), then the two use cases, `claimNext` and `review`, tested against it.

## Files

- `src/testing/in-memory-submission-repository.ts` — `createInMemorySubmissionRepository`
- `src/application/review-queue.ts` — `claimNext`, `review`
- `src/application/submission-repository.ts`, `src/domain/submission.ts`, `src/adapters/rest-submission-repository.ts` — ready-made port, types and REST adapter, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
