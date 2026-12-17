# Capture the golden master of a legacy formatter

The weekly progress email is built by `formatDigest`, legacy code from 2019 that nobody fully understands. Before anyone changes it, its current output has to be pinned down. Write `recordGoldenMaster` and `compareWithGoldenMaster`, then pick inputs in `tests/student/golden-inputs.ts` that cover every branch of the formatter: the master recorded on them must catch seven broken versions of it.

## Files

- `src/testing/golden-master.ts` — `recordGoldenMaster`, `compareWithGoldenMaster`
- `tests/student/golden-inputs.ts` — your inputs for the golden master
- `src/legacy-digest.ts`, `src/digest.ts` — the legacy formatter and its types, do not change
- `tests/unit/*.test.ts` — checks of the tools and of your inputs (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
