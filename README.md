# The Mediator pattern: untangle the fields of an enrollment form

The course enrollment form has a plan picker, a seats field for team plans, a promo code field and a price summary. Today every field reaches into its neighbors, so none of them works alone and the pricing rules are spread across the fields. Make each field talk only to its mediator and move the rules into `createEnrollmentForm`, keeping the form's behavior the same.

## Files

- `src/fields.ts` — `PlanPicker`, `SeatsField`, `PromoField`, `PriceSummary`: rewrite them
- `src/enrollment-form.ts` — `createEnrollmentForm`, the mediator: rewrite it
- `src/plans.ts` — plans, prices, promo codes, `FormEvent` and `FormMediator`, ready (do not change)
- `tests/unit/fields.test.ts`, `tests/unit/enrollment-form.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
