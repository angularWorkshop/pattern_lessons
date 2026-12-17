# The Template Method pattern: a student import pipeline

Teachers bring student lists as CSV files and as JSON exports from another LMS. Write the common import algorithm once, in the base class: parse, validate each row, convert it, skip duplicates, save everything in one call and return a report. Then write two subclasses that fill in only the steps of their format.

## Files

- `src/import-pipeline.ts` — the `ImportPipeline` base class with the `run` template method: write it
- `src/csv-import.ts` — `CsvRosterImport`: write its steps
- `src/lms-import.ts` — `LmsRosterImport`: write its steps
- `src/student.ts` — `Student`, the report types, `StudentStore`, `MemoryStudentStore` and `DEFAULT_GROUP`, ready (do not change)
- `tests/unit/import-pipeline.test.ts`, `tests/unit/roster-imports.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
