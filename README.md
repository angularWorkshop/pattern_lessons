# Course widget SDK, part 1: adapters and factories instead of the old widget

Partner sites embed a course card widget. The old widget in `src/legacy-widget.ts` does everything in one function: it loads a course from one of two API versions, reads two different response formats, and builds both layouts. Take it apart into layers: two adapters that turn each API format into one `CourseCard`, a factory that picks how to load a course by the API version, and a factory that picks how to show a card by the layout. The new layers must show exactly what the old widget showed.

## Files

- `src/adapters/course-v1.ts` — `courseFromV1`: write it
- `src/adapters/course-v2.ts` — `courseFromV2`: write it
- `src/course-source.ts` — `createCourseSource`: write it
- `src/renderers.ts` — `createRenderer`: write it
- `src/widget-types.ts` — card, DTO, config, source and renderer types, ready (do not change)
- `src/legacy-widget.ts` — the old widget, the reference for what partners see, ready (do not change)
- `tests/unit/adapters.test.ts`, `tests/unit/widget.test.ts`, `tests/unit/fixtures.ts` — behavior checks and test data (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
