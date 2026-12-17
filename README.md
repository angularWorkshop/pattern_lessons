# The State pattern: a state machine for exercise review

A submitted exercise goes through review: draft, submitted, in review, changes requested, approved. Today the review screen checks flags in every handler, and a mentor once approved a draft. Write the transition table and a function that moves a submission only along it, and a submission object that keeps its state, counts attempts, needs a comment when changes are requested, and records every transition.

## Files

- `src/review-machine.ts` — `transitions`, `nextState`, `allowedEvents`: write them
- `src/submission.ts` — `createSubmission`: write it
- `src/review-types.ts` — states, events, transition record, `MAX_ATTEMPTS`, ready (do not change)
- `src/review-buttons.ts` — the review screen buttons that use `can`, ready (do not change)
- `tests/unit/review-machine.test.ts`, `tests/unit/submission.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
