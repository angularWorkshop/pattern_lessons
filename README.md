# Move one formatter scenario to the new implementation

The golden master of the weekly progress email was recorded in the previous exercise and lies in `tests/golden/digest.master.json`. Now the rewrite starts, one scenario at a time: write a new, clean formatter for English emails only, and a router in front of the old code that sends English emails to the new formatter and everything else to the legacy one. The output must stay exactly the same as the golden master.

## Files

- `src/digest/en-digest.ts` — `formatEnglishDigest`, written from scratch
- `src/digest/router.ts` — `createDigestRouter(routes, legacy)`
- `src/digest/index.ts` — `digestRouter` and `formatDigest` used by the app
- `src/legacy-digest.ts`, `src/digest.ts`, `src/testing/golden-master.ts`, `tests/golden/digest.master.json` — ready, do not change
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
