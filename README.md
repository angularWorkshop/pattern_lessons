# Implement commands for a todo board with undo/redo.

The lesson todo board (`Board`) changes cards right away and remembers nothing. Turn every board action into a command object with `execute()` and `undo()`, and build a history that runs commands and steps back and forward through them. A new action after undo drops the redo branch; a command that fails does not enter the history.

## Files

- `src/commands.ts` — `addCardCommand`, `moveCardCommand`, `removeCardCommand`: write them
- `src/history.ts` — `CommandHistory` with `run`, `undo`, `redo`, `canUndo`, `canRedo`: write it
- `src/board.ts` — the board and its cards, ready (do not change)
- `src/command.ts` — the `Command` interface, ready (do not change)
- `tests/unit/commands.test.ts`, `tests/unit/history.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
