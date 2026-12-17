# The Strategy pattern: from a discount `switch` to a strategy map

The checkout computes the discount in one `switch` on the promo kind, and every new promo has meant another `case`. Move each rule into its own function in a strategy map, and write a calculator that takes the map as a parameter: it picks the strategy by the promo kind, keeps the discount between zero and the subtotal, and rejects unknown kinds. A new promo kind must be one more entry in a map, with no change to the calculator.

## Files

- `src/discount-strategies.ts` — `discountStrategies`: write it
- `src/discount.ts` — `createDiscountCalculator`: write it; the old `switch` in the starter code shows today's rules
- `src/checkout.ts` — cart, promo, strategy and calculator types, `formatCents`, ready (do not change)
- `src/checkout-summary.ts` — the checkout summary that uses a calculator, ready (do not change)
- `tests/unit/discount-strategies.test.ts`, `tests/unit/discount.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
