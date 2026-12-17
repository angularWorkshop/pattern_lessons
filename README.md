# The Interpreter pattern: a rule engine for capstone access without eval

Access to the capstone project is decided by a rule that the admin panel stores as JSON: conditions on facts about the student, combined with `all` and `any`. The rule types, the student facts and the stored rule are ready. Write the parser that checks the JSON and turns it into a rule tree, and the engine that runs the tree for a student and explains every refusal. Nothing in a rule is ever run as code.

## Files

- `src/parse-rule.ts` — `parseRule`: write it
- `src/rule-engine.ts` — `checkRule` and `createAccessCheck`: write them
- `src/rule.ts` — `Rule`, `Condition`, `Operator`, `Decision`, `OPERATORS`, ready (do not change)
- `src/student.ts` — `Student`, `FactRegistry`, `capstoneFacts`, `capstoneRule`, ready (do not change)
- `tests/unit/parse-rule.test.ts`, `tests/unit/rule-engine.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
