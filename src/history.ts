import type { Command } from './command.js';

// TODO: the history runs commands and lets the user step back (undo) and forward again (redo).
// undo() and redo() return true when they did something and false when there was nothing to do.
export class CommandHistory {
  run(command: Command): void {
    throw new Error('Not implemented: CommandHistory.run');
  }

  undo(): boolean {
    throw new Error('Not implemented: CommandHistory.undo');
  }

  redo(): boolean {
    throw new Error('Not implemented: CommandHistory.redo');
  }

  canUndo(): boolean {
    throw new Error('Not implemented: CommandHistory.canUndo');
  }

  canRedo(): boolean {
    throw new Error('Not implemented: CommandHistory.canRedo');
  }
}
