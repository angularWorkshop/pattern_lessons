# The Memento pattern: snapshot history for a lesson outline editor

The lesson outline editor already has its edit methods. Add snapshots to it: `save` gives a copy of the outline that later edits cannot change, `restore` brings it back, `matches` compares. Then write a snapshot history with undo, redo, a size limit and a list of labels that works with any object able to save and restore itself.

## Files

- `src/outline-editor.ts` — `save`, `restore`, `matches` of `OutlineEditor`: write them (the edit methods are ready)
- `src/snapshot-history.ts` — `SnapshotHistory`: write it
- `src/outline.ts` — outline types and the `Originator` interface, ready (do not change)
- `tests/unit/outline-editor.test.ts`, `tests/unit/snapshot-history.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
