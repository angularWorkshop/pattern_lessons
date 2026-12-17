# Normalize sections, topics and exercises into an entity store

The API returns a course as a tree: sections hold topics, topics hold exercises. Renaming or moving one exercise in such a tree means walking and copying it. Write entity tables (`byId` and `ids`), a function that turns the tree into flat tables linked by ids, and two updates of the normalized course: rename and move an exercise.

## Files

- `src/entity-table.ts` — `createTable`, `upsert`, `removeById`: write them
- `src/normalize.ts` — `normalizeCourse`: write it
- `src/course-updates.ts` — `renameExercise` and `moveExercise`: write them
- `src/course-tree.ts`, `src/entities.ts` — the API tree types and the normalized types, ready (do not change)
- `tests/unit/*.test.ts`, `tests/unit/fixtures.ts` — behavior checks and a sample course (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
