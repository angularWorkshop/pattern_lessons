# Payment provider factory without changes to the calling code

The payment provider factory picks a provider with a `switch`, so each new payment method means editing the factory. Make the factory keep a list of registered methods and know no concrete provider, add a new method, installments, and register all methods in one place. The checkout code must not change.

## Files

- `src/payment-factory.ts` — `createPaymentProviderFactory`: rewrite it
- `src/providers/installments.ts` — `createInstallmentsProvider`: write it
- `src/payments.ts` — `createPayments`: register the methods
- `src/payment-provider.ts`, `src/providers/card.ts`, `src/providers/sbp.ts`, `src/checkout.ts` — ready (do not change)
- `tests/unit/payments.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
