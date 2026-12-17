# Required fields in a builder and a typed result

The quiz question builder lets you call `build()` before the text, the options and the answer are set, and returns a draft where everything is optional. Make the builder's type track the required steps: an incomplete `build()` does not compile, a complete one returns `SingleChoiceQuestion` or `MultipleChoiceQuestion`. Check the same at runtime, plus the rules for options, answers and points.

## Files

- `src/question-builder.ts` — `QuestionBuilder` and `question()`: rewrite them
- `src/question.ts` — the question types, ready (do not change)
- `tests/types/question-builder.types.ts` — type checks (read them, do not change)
- `tests/unit/question-builder.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. Until the types are right, the terminal shows `TYPE ERRORS` for `tests/types`. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
