# A headless pagination controller and two different UIs

The course catalog needs pagination twice: page links on a wide screen and one line "Page 2 of 5" on a phone. Write the pagination logic once, as a controller without markup, and two thin UIs over it that only show its state and turn clicks into its methods.

## Files

- `src/pagination.ts` — `createPagination`: write it
- `src/pagination-views.ts` — `createLinksPager` and `createCompactPager`: write them
- `src/pagination-types.ts` — `PaginationController`, `PaginationState`, `Pager` and other types, ready (do not change)
- `tests/unit/pagination.test.ts`, `tests/unit/pagination-views.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
