# The Composite pattern: a nested navigation menu

The platform sidebar is a tree: links inside groups, groups inside groups. Write a link and a group that share one `MenuItem` interface, so the sidebar and the groups themselves never check what kind of item they hold. A group counts the links inside it, finds the path of labels to the active page, and renders itself open only when the active page is inside.

## Files

- `src/menu-link.ts` — `createLink`: write it
- `src/menu-group.ts` — `createGroup`: write it
- `src/menu.ts` — the `MenuItem` interface and `indent`, ready (do not change)
- `src/sidebar.ts` — the sidebar that renders a list of `MenuItem`, ready (do not change)
- `tests/unit/menu.test.ts`, `tests/unit/sidebar.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
