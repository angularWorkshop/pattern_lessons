# Course card factory: from a server response to a model for the interface

The backend sends courses with `snake_case` fields, `null` values and numbers as strings. Write a factory that turns one such DTO into a card model of the right kind (free, paid or coming soon) and normalizes its fields, plus a function that builds cards for a whole list and counts the DTOs it skipped.

## Files

- `src/course-card-factory.ts` — `createCourseCard` and `createCourseCards`: write them
- `src/course-dto.ts` — what the backend sends, ready (do not change)
- `src/course-card.ts` — the card models, ready (do not change)
- `src/catalog.ts` — the catalog page that uses the cards, ready (do not change)
- `tests/unit/course-card-factory.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
