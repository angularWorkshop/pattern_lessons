# Find the smells in a module with three similar branches and remove them

The old notification module (`buildLegacyNotification`) has one near-identical `if` branch per event type and reads the system clock inside. Name the code smells you see, then write the new version: a table of rules with one entry per event type and a `buildNotification` that takes the current time as an argument. The new version must return exactly what the old one returns at the same moment.

## Files

- `src/diagnosis.ts` — `smells`: the code smells of the old module, fill it in
- `src/notification-rules.ts` — `notificationRules`: one rule per event type, write it
- `src/notifications.ts` — `buildNotification(event, now, rules?)`: write it
- `src/legacy-notifications.ts` — the old module, ready (do not change)
- `src/types.ts` — types, ready (do not change)
- `tests/unit/notifications.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
