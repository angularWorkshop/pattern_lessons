# Course widget SDK, part 2: a facade with an event decorator

The adapters and factories from part 1 are ready in `src/`. Partners should not have to know about them: they need one function that takes their settings and renders a course card. Write a decorator that reports loading events to the partner without changing the `CourseSource` interface, a facade `createWidgetSdk` that assembles sources, the decorator and renderers, and a public entry `src/index.ts` that exposes only the facade.

## Files

- `src/with-events.ts` — `withEvents`: write it
- `src/sdk.ts` — `createWidgetSdk`: write it
- `src/index.ts` — the public entry of the package: write it
- `src/sdk-types.ts` — SDK options, events and interface, ready (do not change)
- `src/adapters/`, `src/course-source.ts`, `src/renderers.ts`, `src/widget-types.ts` — part 1, ready (do not change)
- `tests/unit/with-events.test.ts`, `tests/unit/sdk.test.ts`, `tests/unit/fixtures.ts` — behavior checks and test data (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
