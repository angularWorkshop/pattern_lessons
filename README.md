# Builder for configuring dashboard widgets

A dashboard widget has a kind, a title, a size, a position, a refresh interval, filters and a hidden flag. Write a builder that sets them step by step: every step returns a new builder, the old one stays as it was, and `build()` returns the config. The student dashboard preset makes two charts from one base builder and relies on this.

## Files

- `src/widget-builder.ts` — `widget(kind)`: write it
- `src/widget.ts` — `WidgetConfig`, `WidgetBuilder`, `GRID_COLUMNS`, ready (do not change)
- `src/presets.ts` — the student dashboard built with your builder, ready (do not change)
- `tests/unit/widget-builder.test.ts`, `tests/unit/presets.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
