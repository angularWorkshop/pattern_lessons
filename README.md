# Three product changes: Strategy, Factory, Adapter, or just a parameter

Subscription renewal reminders on the learning platform need three changes: send them through the Pushly push service with its own API, add a student plan with a 50% discount, and count days until renewal from a given day instead of the system clock. Make each change with the smallest tool that fits it and record your choices in `decisions`.

## Files

- `src/pushly-notifier.ts` — `createPushlyNotifier`: write it
- `src/discounts.ts` — `discountRules` and `renewalPrice`: rewrite them
- `src/renewal-date.ts` — `daysUntilRenewal`: write it
- `src/decisions.ts` — `decisions`: fill it in
- `src/types.ts`, `src/vendor/pushly.ts`, `src/renewal-reminders.ts` — types, the Pushly SDK types and the reminder flow, ready (do not change)
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
