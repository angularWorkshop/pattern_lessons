# The Visitor pattern: statistics for a lesson content tree

A lesson on the platform is a tree of plain data: the lesson, sections, text, code blocks, quizzes and images. The node types are ready in `src/content.ts`, together with the `ContentVisitor<R>` type that has one handler per node type. Write `visit`, which walks the tree and calls the right handler, and the statistics visitor that counts sections, words, code blocks and lines, quizzes and images, plus the reading time.

## Files

- `src/visit.ts` — `visit`: write it (`ContentVisitor<R>` is ready)
- `src/stats.ts` — `statsVisitor` and `lessonStats`: write them (`LessonStats` and `WORDS_PER_MINUTE` are ready)
- `src/content.ts` — node types and `sampleLesson`, ready (do not change)
- `tests/unit/visit.test.ts`, `tests/unit/stats.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
