# Learning dashboard async flow: retries, cancellation, optimistic updates and rollback

The dashboard state layer from the previous exercise is ready: types, store, actions, reducer, selectors and view model. Now connect it to the server. Teach the reducer to take a completed exercise back, load courses with retries and cancellation, and mark exercises as done before the server answers, with rollback on failure and undo.

## Files

- `src/reducer.ts` — add the `exerciseReverted` branch
- `src/loader.ts` — `createDashboardLoader`: loading with retries and cancellation
- `src/progress-sync.ts` — `createProgressSync`: optimistic completion, rollback and undo
- `src/api.ts`, `src/types.ts`, `src/store.ts`, `src/actions.ts`, `src/selectors.ts`, `src/view-model.ts` — ready-made code, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
