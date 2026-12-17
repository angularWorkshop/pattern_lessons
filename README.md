# The Command pattern: save the history and restore the board after a restart

The lesson todo board already has commands with undo and redo (`commands.ts`, `CommandHistory`). Now the history has to outlive a page reload. Turn saved actions back into commands, build a session that runs actions and saves its history as JSON to a storage, and restore a new board from the initial cards by replaying that history. The redo branch is saved too; a broken or unknown saved history is an error.

## Files

- `src/command-from-action.ts` — `commandFromAction`: write it
- `src/board-session.ts` — `BoardSession` with `run`, `undo`, `redo`, `save`, and `restoreSession`: write them
- `src/board-action.ts` — `BoardAction`, `BoardCommand`, `SavedHistory` types, ready (do not change)
- `src/storage.ts` — `HISTORY_KEY`, `KeyValueStorage`, `createMemoryStorage`, ready (do not change)
- `src/board.ts`, `src/command.ts`, `src/commands.ts`, `src/history.ts` — the board, its commands and `CommandHistory` from the previous exercise, ready (do not change)
- `tests/unit/command-from-action.test.ts`, `tests/unit/board-session.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
