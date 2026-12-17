# Pass the clock and the HTTP client as dependencies instead of direct calls

The study streak service and the deadline reminder service call `new Date()`, `Date.now()` and `fetch` themselves, so their tests depend on the real time and the network. Make both services receive a `Clock` and an `HttpClient` as dependencies: `createStreakService({ clock, http })` and `createReminderService({ clock, http })`. The interfaces and their real implementations are ready.

## Files

- `src/streak.ts` — `createStreakService`: take the dependencies
- `src/reminders.ts` — `createReminderService`: take the dependencies
- `src/deps.ts` — `Clock`, `HttpClient`, `ServiceDeps`, `systemClock`, `fetchHttpClient`, ready (do not change)
- `tests/unit/services.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
