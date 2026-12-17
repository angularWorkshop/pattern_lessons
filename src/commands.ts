import type { Board, Card, Column } from './board.js';
import type { Command } from './command.js';

// TODO: each function returns a command for the board.
// execute() makes the change, undo() returns the board to how it was right before that execute().
// Creating a command must not change the board.

export function addCardCommand(board: Board, card: Card): Command {
  throw new Error('Not implemented: addCardCommand');
}

export function moveCardCommand(board: Board, cardId: string, to: Column): Command {
  throw new Error('Not implemented: moveCardCommand');
}

export function removeCardCommand(board: Board, cardId: string): Command {
  throw new Error('Not implemented: removeCardCommand');
}
