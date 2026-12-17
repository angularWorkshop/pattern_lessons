# A vertical slice and a migration plan from the old runtime

The Course Runtime core from the previous lesson is ready: ports, use cases and in-memory fakes. Now connect one scenario end to end, the course outline: a REST adapter for the course catalog, the existing use case and a view model for the screen. The other scenarios stay on the old runtime for now: write the migration plan as data and a router that sends each scenario to the old or the new runtime by that plan.

## Files

- `src/infrastructure/rest-course-catalog.ts` — `createRestCourseCatalog`: write it
- `src/ui/outline-view.ts` — `toOutlineView`: write it
- `src/migration/plan.ts` — `migrationPlan`: fill it in
- `src/migration/runtime-router.ts` — `createRuntime`: write it
- `src/composition-root.ts` — `createApp`, assembles the slice, ready (do not change)
- `src/infrastructure/http.ts` — `FetchFn` and the course DTO types, ready (do not change)
- `src/domain/`, `src/application/`, `src/testing/` — the Course Runtime core from the previous lesson, ready (do not change)
- `tests/unit/*.test.ts` — behavior and dependency rule checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
