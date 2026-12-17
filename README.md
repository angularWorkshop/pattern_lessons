# The same import pipeline on pluggable steps

The student import from the previous lesson is built on inheritance: a base class with the `run` template method and a subclass per format. It is kept in `src/legacy/`. Rebuild it without inheritance: `createImportPipeline(steps, store)` takes the steps as functions, gives defaults to the optional ones, and the two formats become plain step objects. The new pipeline must give the same results as the old classes.

## Files

- `src/import-pipeline.ts` — `createImportPipeline`: write it (the step types are ready)
- `src/formats.ts` — `combineValidators`, `csvSteps`, `lmsSteps`: write them
- `src/legacy/` — the old pipeline on a template method, ready (do not change, the tests compare with it)
- `src/student.ts` — `Student`, the report types, `StudentStore`, `MemoryStudentStore` and `DEFAULT_GROUP`, ready (do not change)
- `tests/unit/import-pipeline.test.ts`, `tests/unit/formats.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
