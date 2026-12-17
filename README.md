# Find and fix a listener leak after a widget is removed

The course sidebar shows a progress widget that listens to progress events, sends an analytics heartbeat and loads a summary when mounted. Users report that a closed widget keeps reacting to progress and keeps sending analytics, and after a few tab switches one event updates the sidebar several times. The code looks fine at first sight: find the leaks in the widget and in the host that swaps widgets, and fix them.

## Files

- `src/progress-widget.ts` — `ProgressWidget` with `mount` and `destroy`: find and fix the bugs
- `src/widget-host.ts` — `WidgetHost` that opens one widget per tab: find and fix the bug
- `src/emitter.ts` — the event source `TypedEmitter` with `on`, `off`, `emit`, `listenerCount`, ready (do not change)
- `src/events.ts` — the event map `ProgressEvents`, ready (do not change)
- `tests/unit/progress-widget.test.ts`, `tests/unit/widget-host.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
