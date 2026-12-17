# An event log that rebuilds state from a list of events

The progress of a student is not stored as a ready state. The log keeps what happened (an exercise was opened, completed, the course was reset) and computes the state by replaying the events in order. Write `applyEvent`, which applies one event, and `createEventLog`, which appends events, saves them, restores them after a reload and shows the state at any moment of the past.

## Files

- `src/apply-event.ts` — `applyEvent`: write it (`initialProgress` is ready)
- `src/event-log.ts` — `createEventLog`: write it (the `EventLog` interface is ready)
- `src/progress-events.ts` — `ProgressEvent`, `ProgressState`, `EventStorage` and an in-memory storage, ready (do not change)
- `tests/unit/*.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
