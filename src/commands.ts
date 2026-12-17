import type { Board, Card, Column } from './board.js';
import type { Command } from './command.js';

export function addCardCommand(board: Board, card: Card): Command {
  return {
    execute() {
      board.insert(card);
    },
    undo() {
      board.remove(card.id);
    },
  };
}

export function moveCardCommand(board: Board, cardId: string, to: Column): Command {
  let from: Column | undefined;
  return {
    execute() {
      from = board.get(cardId).column;
      board.setColumn(cardId, to);
    },
    undo() {
      if (from) board.setColumn(cardId, from);
    },
  };
}

export function removeCardCommand(board: Board, cardId: string): Command {
  let removed: { card: Card; index: number } | undefined;
  return {
    execute() {
      removed = board.remove(cardId);
    },
    undo() {
      if (removed) board.insert(removed.card, removed.index);
    },
  };
}
