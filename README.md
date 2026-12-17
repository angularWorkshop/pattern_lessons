# Cover a legacy function with tests before changing its structure

`calculateRefund` decides how much money a student gets back for a subscription. It has five branches, and nobody remembers why some of them look the way they do. Before anyone changes this function, pin down what it does now: write checks that pass on the real function and catch each broken version prepared in the tests. The function itself stays as it is.

## Files

- `tests/student/refund.cases.ts` — your checks, write them
- `src/refund.ts` — `calculateRefund` and its types, ready (do not change)
- `tests/student/refund.test.ts` — runs your checks on the real function (do not change)
- `tests/unit/refund.check.test.ts` — checks of your checks (read it, do not change)
- `tests/unit/mutants/refund.ts` — broken versions your checks must catch (do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
