# The State pattern: fix UI state that shows loading, error and success at once

On the exercise page the student sees the review status of their work: a spinner while it loads, the error with a retry button, or the review itself. The panel keeps three flags, and after a failure, a second load or a reset the block shows a spinner, an error and an old review at the same time. Replace the flags with one state that can be only one thing at a time, and fix the panel so late answers and answers after a reset do not change it.

## Files

- `src/review-status-state.ts` — the `ReviewStatusState` type: rewrite it
- `src/review-status-panel.ts` — `createReviewStatusPanel` with `load`, `retry`, `reset`: find and fix the bugs
- `src/review-status-view.ts` — `reviewStatusView`, what the status block draws: update it to the new state
- `src/types.ts` — review types, `ReviewApi`, `ReviewStatusView` and labels, ready (do not change)
- `src/fake-review-api.ts` — a fake API for the tests, ready (do not change)
- `tests/unit/review-status-panel.test.ts`, `tests/unit/review-status-view.test.ts` — behavior checks (read them, do not change)
- `tests/types/review-status-state.types.ts` — type checks for `tsc` (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
