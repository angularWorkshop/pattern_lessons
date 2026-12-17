# Rewrite noisy test data with a builder and scenario methods

The certificate tests take their data from `src/testing/fixtures.ts`: seven scenarios written out in full, more than two hundred lines where every scenario repeats the learner, the plan and all lessons. Write `anEnrollment()`, a builder with scenario methods such as `withCompletedSection(0)` and `withExpiredAccess()`, and rewrite the fixtures with it so that every scenario builds exactly the same data in one line.

## Files

- `src/testing/enrollment-builder.ts` — `anEnrollment` and `EnrollmentBuilder` with scenario methods
- `src/testing/fixtures.ts` — the scenarios to rewrite with the builder
- `src/testing/clock.ts`, `src/enrollment.ts` — ready-made dates, types, `validateEnrollment`, `certificateStatus`, do not change
- `tests/unit/legacy-fixtures.ts` — the old scenarios the new ones are compared with
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
