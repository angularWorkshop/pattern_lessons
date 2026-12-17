import type { Command } from './command.js';

export class CommandHistory<C extends Command = Command> {
  private done: C[] = [];
  private undone: C[] = [];

  run(command: C): void {
    command.execute();
    this.done.push(command);
    this.undone = [];
  }

  undo(): boolean {
    const command = this.done.pop();
    if (!command) return false;
    command.undo();
    this.undone.push(command);
    return true;
  }

  redo(): boolean {
    const command = this.undone.pop();
    if (!command) return false;
    command.execute();
    this.done.push(command);
    return true;
  }

  canUndo(): boolean {
    return this.done.length > 0;
  }

  canRedo(): boolean {
    return this.undone.length > 0;
  }

  // Executed commands, the oldest first.
  doneCommands(): C[] {
    return [...this.done];
  }

  // Undone commands in the order redo() would run them: the next one first.
  undoneCommands(): C[] {
    return [...this.undone].reverse();
  }
}
