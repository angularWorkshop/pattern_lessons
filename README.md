# The Visitor pattern: a second visitor that exports the lesson tree to Markdown

The lesson content tree, `visit` and the statistics visitor from the previous exercise are ready. Add a new operation without touching them: a visitor that turns the lesson into Markdown, with heading levels that follow the nesting of sections, and a visitor that collects the table of contents.

## Files

- `src/markdown.ts` — `markdownVisitor` and `toMarkdown`: write them (`Render`, `MarkdownOptions` and `MAX_HEADING_DEPTH` are ready)
- `src/toc.ts` — `tocVisitor`: write it (`TocEntry` is ready)
- `src/content.ts`, `src/visit.ts`, `src/stats.ts` — node types, `visit` and the statistics visitor, ready (do not change)
- `tests/unit/markdown.test.ts`, `tests/unit/toc.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
