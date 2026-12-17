# Split a checkout function by responsibility without changing its result

`checkout` validates the cart, prices it, saves the order, writes the receipt and emails it, all in one function. Move cart validation, pricing and the receipt into their own modules and leave in `checkout` only the order of steps. The characterization tests of `checkout` must stay green; each new role gets its own tests.

## Files

- `src/cart-validation.ts` — `validateCart`: write it
- `src/pricing.ts` — `priceCart`: write it
- `src/receipt.ts` — `formatReceipt`: write it
- `src/checkout.ts` — `checkout`: leave only the order of steps
- `src/types.ts` — types, ready (do not change)
- `tests/unit/checkout.test.ts`, `tests/unit/roles.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
