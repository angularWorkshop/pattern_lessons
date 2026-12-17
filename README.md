# Abstract Factory: provider, validator, and formatter of one payment system

The course checkout supports two payment methods: a card and an invoice for companies. Each method needs three parts that only work together: a validator for the form fields, a provider that sends the payment to the API, and a formatter for the receipt line. Write a factory for each method that creates all three parts around one API client, and the checkout function that pays through any such factory.

## Files

- `src/integrations.ts` — `createCardIntegration`, `createInvoiceIntegration`: write them
- `src/checkout.ts` — `payForCourse`: write it
- `src/payment.ts` — interfaces of the parts and of the factory, ready (do not change)
- `src/money.ts` — `toDecimal` and `formatAmount`, ready (do not change)
- `tests/unit/integrations.test.ts`, `tests/unit/checkout.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
