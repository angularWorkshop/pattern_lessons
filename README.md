# The Composite pattern: completion across sections, topics, and exercises

A course is a tree: sections hold topics, topics hold exercises. Write an exercise and a group that share one `CourseNode` interface, so the course page can ask any node for its progress, its next unfinished exercise, and its outline. The course percent comes from counting exercises on every level, is rounded down, and an empty section does not break it.

## Files

- `src/percent.ts` — `toPercent`: write it
- `src/course-tree.ts` — `createExercise` and `createGroup`: write them
- `src/course-node.ts` — the `CourseNode` interface, progress types and `indent`, ready (do not change)
- `src/course-summary.ts` — the course page summary that uses `CourseNode`, ready (do not change)
- `tests/unit/percent.test.ts`, `tests/unit/course-tree.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
