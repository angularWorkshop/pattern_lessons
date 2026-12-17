# Replace direct singleton imports with a registry from the composition root

Lesson progress code imports the logger, the progress API, and the clock straight from `singletons.ts`, so a test cannot swap them and every call goes to the real network. Write a small service registry, make the progress tracker take every service from a registry it gets, and build the app in one composition root that registers the real services, or the ones a test passes in.

## Files

- `src/registry.ts` — `createRegistry`: write it
- `src/progress.ts` — `createProgressTracker`: write it, the old `completeLesson` goes away
- `src/main.ts` — `createDefaultServices`, `createApp`: write them
- `src/services.ts` — service, registry, and tracker interfaces, ready (do not change)
- `src/singletons.ts` — the real logger, API, and clock, ready (do not change)
- `tests/unit/registry.test.ts`, `tests/unit/progress.test.ts`, `tests/unit/main.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
