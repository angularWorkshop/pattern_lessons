# A value object for the progress percent with protection from wrong values

Progress on the platform is a plain `number`, and screens have shown `-3%`, `104%` and `NaN%`. Write `ProgressPercent`: a value object that checks its value when it is created, can only be created through `of` and `fromCounts`, cannot be changed and is compared by value. Then use it in the progress summary.

## Files

- `src/progress-percent.ts` — the `ProgressPercent` class
- `src/progress-summary.ts` — `overallProgress` and `progressLabel`
- `src/progress-bar.ts` — ready-made `renderBar`, do not change
- `tests/unit/progress-percent.test.ts` — behavior checks (read them, do not change)
- `tests/types/progress-percent.types.ts` — type checks for `tsc` (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
