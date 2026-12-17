# The Flyweight pattern: an icon style pool that reuses equal descriptions

The course outline shows a status icon next to every exercise, and a long course has hundreds of them. Most icons look the same, but each one gets its own style object. Write a pool that gives out one shared, frozen style for every distinct description, and an outline function that keeps the exercise and its row outside the shared style.

## Files

- `src/icon-style-pool.ts` — `createIconStylePool`: write it
- `src/outline-icons.ts` — `outlineIcons`: write it
- `src/icons.ts` — icon and exercise types, the status icon descriptions, ready (do not change)
- `tests/unit/icon-style-pool.test.ts`, `tests/unit/outline-icons.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
