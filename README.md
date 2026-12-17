# Add a new plan through an extension point without touching the old ones

Subscription prices come from `quote`, which has one branch per plan. Build an extension point instead: `createPricing(plans)` takes a list of plans and quotes through them, and `defaultPlans` lists the existing Basic and Pro price functions as they are. Then add the new Team plan as its own file and one more entry in the list.

## Files

- `src/pricing.ts` — `defaultPlans`, `createPricing`, `quote`: write them
- `src/plans/team.ts` — `teamPrice`: write it
- `src/plans/basic.ts`, `src/plans/pro.ts` — the existing plans, ready (do not change)
- `src/types.ts` — types, ready (do not change)
- `tests/unit/pricing.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
