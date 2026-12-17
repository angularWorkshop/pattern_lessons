# The Interpreter pattern: a course filter language like tag = "patterns" AND level != "advanced"

The course catalog gets a filter typed as text: `tag = "patterns" AND level != "advanced"`. The tokenizer and the filter tree types are ready. Write the parser that turns the text into a tree and reports mistakes with their position, and the interpreter that runs the tree against a course.

## Files

- `src/parse.ts` — `parseFilter`: write it (the grammar is in the comment)
- `src/evaluate.ts` — `evaluate` and `filterCourses`: write them
- `src/filter.ts` — `Filter`, `Field`, `Operator`, `FIELD_TYPES`, ready (do not change)
- `src/tokens.ts` — `tokenize`, ready (do not change)
- `src/course.ts` — `Course` and `catalog`, ready (do not change)
- `tests/unit/parse.test.ts`, `tests/unit/evaluate.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
