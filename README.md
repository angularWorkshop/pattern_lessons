# A table of tests for every reducer transition

The exercise list reducer from the previous lesson is ready. Describe its behavior as a table: each row is a state, an action and the expected result (or `'same'` when the reducer must return the same object). A ready test runs every row with `it.each`. The table must pass on the real reducer, cover every action type and every refused action, and catch each broken reducer in `tests/unit/mutants/reducers.ts`.

## Files

- `tests/student/transitions.ts` — `transitions`: write the rows here
- `tests/transition.ts` — the `Transition` type, `makeState`, `sampleExercises` and `checkTransition`, ready (do not change)
- `tests/student/transitions.test.ts` — runs your rows on the real reducer (do not change)
- `tests/unit/transitions.check.test.ts`, `tests/unit/mutants/reducers.ts` — checks of your table and the broken reducers (read them, do not change)
- `src/exercise-list-reducer.ts`, `src/exercise-list-types.ts` — the reducer under test and its types, ready (do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
