# Move badge conditions from the template into a view model factory

The old course card template decides right in the markup which badges to show: New, Bestseller, a discount, Included in subscription, Free, Enrolled. Move every condition into a list of badge rules, write a factory that builds the badges of a card from the rules, and a new template that only places ready badges. The new code must give exactly the same HTML as the old template.

## Files

- `src/badge-rules.ts` — `badgeRules`: write them (`BadgeRule` is ready)
- `src/badges-view-model.ts` — `createBadgeFactory`: write it (`MAX_BADGES`, `BadgeFactory` and `toBadges` are ready)
- `src/badges-template.ts` — `renderBadges`: write it
- `src/course.ts` — types and `DAY_MS`, ready (do not change)
- `src/legacy-badges-template.ts` — the old template the new code is compared with, ready (do not change)
- `tests/unit/badges.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
