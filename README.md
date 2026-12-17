# Find and fix a nested object shared by two widgets

Users of the dashboard report odd things: a filter set on one progress widget shows up on another, changing a duplicate changes the original, and undo brings back a widget that already has the newer settings. The widget code looks fine at a glance, but several functions hand out nested objects that someone else still holds. Find every such place and fix it.

## Files

- `src/widgets.ts` — `createWidget`, `duplicateWidget`, `resetSettings`: find and fix the bugs
- `src/widget-updates.ts` — `setFilter`, `toggleSeries`, `moveWidget`: find and fix the bugs
- `src/widget.ts` — `Widget` types and `WIDGET_DEFAULTS`, ready (do not change)
- `tests/unit/widgets.test.ts`, `tests/unit/widget-updates.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
