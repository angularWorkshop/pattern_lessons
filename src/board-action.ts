import type { Card, Column } from './board.js';
import type { Command } from './command.js';

// A board action as plain data: it survives JSON.stringify and JSON.parse.
export type BoardAction =
  | { type: 'add'; card: Card }
  | { type: 'move'; cardId: string; to: Column }
  | { type: 'remove'; cardId: string };

// A board command that also carries the action it was made from.
export interface BoardCommand extends Command {
  readonly action: BoardAction;
}

// What lies in the storage under HISTORY_KEY.
export interface SavedHistory {
  done: BoardAction[];
  undone: BoardAction[];
}
