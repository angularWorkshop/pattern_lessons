# The Mediator pattern: catalog search with filters and pages

The catalog search screen has a search box, a filter panel, a pager and a results list. Each part reports its own changes and knows nothing about the others. Write the pager and a mediator that creates the parts and coordinates them: a new query or filter sends the search back to page 1, every user action sends one request, and a late answer to an old query does not replace newer results.

## Files

- `src/pager.ts` — `Pager`: write it
- `src/search-mediator.ts` — `createSearchMediator`: write it
- `src/search-components.ts` — `SearchBox`, `FilterPanel`, `ResultsList`, ready (do not change)
- `src/catalog.ts` — catalog types and the `CatalogApi` interface, ready (do not change)
- `tests/unit/pager.test.ts`, `tests/unit/search-mediator.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
