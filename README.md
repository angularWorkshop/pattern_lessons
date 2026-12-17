# The Bridge pattern: stop the explosion of exporter classes

The progress report can be exported as CSV, JSON, or Markdown, and sent to a download, the clipboard, or cloud storage. The old exporter in `src/legacy-export.ts` has a branch for each of the nine combinations. Split it into three formats and three destinations joined by one `createExporter`, so a new format or a new destination is one new object. Every combination must do exactly what the old code did.

## Files

- `src/formats.ts` — `csvFormat`, `jsonFormat`, `markdownFormat`: write `render`
- `src/destinations.ts` — `toDownload`, `toClipboard`, `toCloud`: write them
- `src/exporter.ts` — `createExporter`: write it
- `src/report.ts` — report, file, format, destination and dependency types, `slugify`, ready (do not change)
- `src/legacy-export.ts` — the old exporter, the reference for the texts, ready (do not change)
- `tests/unit/formats.test.ts`, `tests/unit/exporter.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
