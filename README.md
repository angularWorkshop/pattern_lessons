# The Iterator pattern: walking the tree of sections, topics and exercises

The course sidebar, the "next exercise" button and the progress counter all walk the same tree: sections hold topics, topics hold exercises. Write iterators over this tree with generators: the whole outline depth first, only the exercises, the exercise after the current one, and a `take` helper that reads only as many items as it needs.

## Files

- `src/outline.ts` — `outline`, `exercisesOf`, `nextExercise`: write them
- `src/take.ts` — `take`: write it
- `src/course.ts` — the course tree types and `OutlineEntry`, ready (do not change)
- `tests/unit/outline.test.ts`, `tests/unit/take.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
