import type { Command } from './command.js';

export class CommandHistory {
  private done: Command[] = [];
  private undone: Command[] = [];

  run(command: Command): void {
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
}
