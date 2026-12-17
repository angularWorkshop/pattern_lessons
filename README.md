# A reducer for the exercise list state

The exercise list of a lesson is loaded, selected, filtered and updated after every attempt, and today each handler changes the state in its own way. Write a reducer: a pure function that takes the state and an action and returns the next state without changing the old one, and a small store that runs it on `dispatch` and notifies subscribers.

## Files

- `src/exercise-list-reducer.ts` — `exerciseListReducer`: write it (`initialState` is ready)
- `src/store.ts` — `createStore`: write it (`Store` is ready)
- `src/exercise-list-types.ts` — state, actions and `Reducer` types, ready (do not change)
- `tests/unit/exercise-list-reducer.test.ts`, `tests/unit/store.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
