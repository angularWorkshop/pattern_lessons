# Selectors for course progress and the active exercise

The lesson page keeps the normalized course from T37/E01, the completed exercise ids and the active exercise. Write `createSelector`, which remembers its last result, and selectors that derive what the page shows: the active exercise, the course progress, the outline tree with marks and the next exercise. A selector that builds a new object must return the same object while its inputs stay the same.

## Files

- `src/create-selector.ts` — `createSelector`: write the body (the signatures are ready)
- `src/selectors.ts` — `selectActiveExercise`, `selectCourseProgress`, `selectOutline`, `selectNextExercise`: write them
- `src/app-state.ts`, `src/entities.ts`, `src/entity-table.ts` — the state and the entity types, ready (do not change)
- `tests/unit/*.test.ts`, `tests/unit/state.ts` — behavior checks and a sample state (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
